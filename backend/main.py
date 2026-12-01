import os
from contextlib import asynccontextmanager
from typing import Literal

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import Base, SessionLocal, engine, get_db
from usuarios.models.models import (
    Administrador, Cliente, Empleado, Mensaje, Pedido, PedidoItem, Producto,
)
from usuarios.schemas.schemas import (
    EstadoIn, EstadoPedidoIn, LoginIn, MensajeIn, PedidoIn, PedidoOut,
    PersonalIn, ProductoIn, ProductoOut, RegistroIn, UsuarioOut,
)
from migracion import migrar_desde_usuarios
from security import crear_hash, verificar_password

MODELOS = {"Cliente": Cliente, "Administrador": Administrador, "Empleado": Empleado}
Persona = Cliente | Administrador | Empleado


def cuentas_asignadas():
    variables = (
        "ADMIN_CORREO",
        "ADMIN_PASSWORD",
        "EMPLEADO_CORREO",
        "EMPLEADO_PASSWORD",
    )
    valores = {nombre: os.getenv(nombre) for nombre in variables}
    faltantes = [
        nombre for nombre, valor in valores.items()
        if valor is None or not valor.strip()
    ]
    if faltantes:
        raise RuntimeError(
            "Configura estas variables de entorno antes de iniciar el backend: "
            + ", ".join(faltantes)
        )
    contrasenas_largas = [
        nombre
        for nombre in ("ADMIN_PASSWORD", "EMPLEADO_PASSWORD")
        if len(valores[nombre].encode("utf-8")) > 72
    ]
    if contrasenas_largas:
        raise RuntimeError(
            "Estas contraseñas exceden el límite de 72 bytes de bcrypt: "
            + ", ".join(contrasenas_largas)
        )

    return [
        ("Carlos", "Méndez", valores["ADMIN_CORREO"],
         valores["ADMIN_PASSWORD"], "Administrador"),
        ("Laura", "Gómez", valores["EMPLEADO_CORREO"],
         valores["EMPLEADO_PASSWORD"], "Empleado"),
    ]


def buscar_por_correo(db: Session, correo: str):

    for modelo in MODELOS.values():
        persona = db.scalar(select(modelo).where(modelo.correo == correo))
        if persona is not None:
            return persona
    return None


@asynccontextmanager
async def lifespan(app: FastAPI):
    cuentas = cuentas_asignadas()
    Base.metadata.create_all(bind=engine)
    migrar_desde_usuarios(engine)
    with SessionLocal() as db:
        for nombre, apellido, correo, password, rol in cuentas:
            correo = correo.lower()
            existente = buscar_por_correo(db, correo)
            if existente is not None and existente.rol != rol:
                print(f"[TechCore] Aviso: {correo} ya existe como {existente.rol}; no se creó como {rol}")
                continue
            if existente is None:
                db.add(MODELOS[rol](nombre=nombre, apellido=apellido, correo=correo,
                password_hash=crear_hash(password)))
            else:
                existente.estado = "Activo"
                if not verificar_password(password, existente.password_hash):
                    existente.password_hash = crear_hash(password)
            print(f"[TechCore] Cuenta lista -> {rol}: {correo}")
        db.commit()
    yield


app = FastAPI(title="API TechCore", lifespan=lifespan)

origenes_frontend = [
    origen.strip()
    for origen in os.getenv("FRONTEND_ORIGINS", "").split(",")
    if origen.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origenes_frontend,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_methods=["*"],
    allow_headers=["*"],
)


def usuario_actual(x_usuario_id: int = Header(), x_rol: str = Header(),
    db: Session = Depends(get_db)) -> Persona:

    modelo = MODELOS.get(x_rol)
    persona = db.get(modelo, x_usuario_id) if modelo else None
    if persona is None or persona.estado != "Activo":
        raise HTTPException(status_code=401, detail="Sesión no válida")
    return persona


def solo(*roles: str):

    def verificar(usuario: Persona = Depends(usuario_actual)) -> Persona:
        if usuario.rol not in roles:
            raise HTTPException(status_code=403, detail="No tienes permiso para esta acción")
        return usuario
    return verificar


def buscar(db: Session, modelo, id: int, nombre: str):
    objeto = db.get(modelo, id)
    if objeto is None:
        raise HTTPException(status_code=404, detail=f"{nombre} no encontrado")
    return objeto



@app.post("/registro", response_model=UsuarioOut, status_code=201)
def registrar(data: RegistroIn, db: Session = Depends(get_db)):
    if buscar_por_correo(db, data.correo.lower()):
        raise HTTPException(status_code=400, detail="El correo ya está registrado")
    cliente = Cliente(nombre=data.nombre, apellido=data.apellido, correo=data.correo.lower(),
        password_hash=crear_hash(data.password))

    db.add(cliente)
    db.commit()
    db.refresh(cliente)
    return cliente


@app.post("/login", response_model=UsuarioOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    usuario = buscar_por_correo(db, data.correo.lower())
    if usuario is None or not verificar_password(data.password, usuario.password_hash):
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos")
    if usuario.estado != "Activo":
        raise HTTPException(status_code=403, detail="Usuario inactivo")
    return usuario


@app.get("/productos", response_model=list[ProductoOut])
def ver_productos(categoria: str | None = None, solo_activos: bool = False,
    db: Session = Depends(get_db)):
    consulta = select(Producto)
    if categoria:
        consulta = consulta.where(Producto.categoria.ilike(categoria.strip()))
    if solo_activos:
        consulta = consulta.where(Producto.estado == "Activo")
    return db.scalars(consulta.order_by(Producto.id)).all()


@app.get("/productos/{producto_id}", response_model=ProductoOut)
def ver_producto(producto_id: int, db: Session = Depends(get_db)):
    return buscar(db, Producto, producto_id, "Producto")


@app.post("/productos", response_model=ProductoOut, status_code=201)
def crear_producto(data: ProductoIn, db: Session = Depends(get_db),
    _: Persona = Depends(solo("Administrador"))):
    producto = Producto(**data.model_dump(), estado="Activo")

    db.add(producto)
    db.commit()
    db.refresh(producto)

    return producto


@app.put("/productos/{producto_id}", response_model=ProductoOut)
def actualizar_producto(producto_id: int, data: ProductoIn, db: Session = Depends(get_db),
    _: Persona = Depends(solo("Administrador"))):
    producto = buscar(db, Producto, producto_id, "Producto")
    for campo, valor in data.model_dump().items():
        setattr(producto, campo, valor)

    db.commit()
    db.refresh(producto)

    return producto


@app.patch("/productos/{producto_id}/estado", response_model=ProductoOut)
def cambiar_estado_producto(producto_id: int, data: EstadoIn, db: Session = Depends(get_db),
    _: Persona = Depends(solo("Administrador", "Empleado"))):
    producto = buscar(db, Producto, producto_id, "Producto")
    producto.estado = data.estado

    db.commit()
    db.refresh(producto)

    return producto


@app.delete("/productos/{producto_id}")
def borrar_producto(producto_id: int, db: Session = Depends(get_db),
    _: Persona = Depends(solo("Administrador"))):

    db.delete(buscar(db, Producto, producto_id, "Producto"))
    db.commit()

    return {"message": "Producto borrado exitosamente"}



@app.get("/usuarios", response_model=list[UsuarioOut])
def ver_clientes(db: Session = Depends(get_db),
    _: Persona = Depends(solo("Administrador", "Empleado"))):
    return db.scalars(select(Cliente).order_by(Cliente.id)).all()


@app.post("/usuarios/personal", response_model=UsuarioOut, status_code=201)
def crear_personal(data: PersonalIn, db: Session = Depends(get_db),
    _: Persona = Depends(solo("Administrador"))):

    if buscar_por_correo(db, data.correo.lower()):
        raise HTTPException(status_code=400, detail="El correo ya está registrado")
    persona = MODELOS[data.rol](nombre=data.nombre, apellido=data.apellido, correo=data.correo.lower(),
        password_hash=crear_hash(data.password))

    db.add(persona)
    db.commit()
    db.refresh(persona)

    return persona


@app.patch("/usuarios/{rol}/{usuario_id}/estado", response_model=UsuarioOut)
def cambiar_estado_usuario(rol: Literal["Cliente", "Administrador", "Empleado"], usuario_id: int,
    data: EstadoIn, db: Session = Depends(get_db),
    _: Persona = Depends(solo("Administrador"))):
    persona = buscar(db, MODELOS[rol], usuario_id, rol)
    persona.estado = data.estado

    db.commit()
    db.refresh(persona)

    return persona


@app.post("/pedidos", response_model=PedidoOut, status_code=201)
def crear_pedido(data: PedidoIn, db: Session = Depends(get_db),
    cliente: Persona = Depends(solo("Cliente"))):
    pedido = Pedido(cliente_id=cliente.id, estado="Realizado")
    for item in data.items:
        producto = buscar(db, Producto, item.producto_id, "Producto")
        if producto.estado != "Activo":
            raise HTTPException(status_code=400, detail=f"'{producto.nombre}' no está disponible")
        pedido.items.append(PedidoItem(nombre=producto.nombre, precio=producto.precio,
        cantidad=item.cantidad))

    db.add(pedido)
    db.commit()
    db.refresh(pedido)

    return pedido


@app.get("/pedidos", response_model=list[PedidoOut])
def ver_pedidos(cliente_id: int | None = None, db: Session = Depends(get_db),
    usuario: Persona = Depends(usuario_actual)):
    consulta = select(Pedido)
    if usuario.rol == "Cliente":
        consulta = consulta.where(Pedido.cliente_id == usuario.id)
    elif cliente_id:
        consulta = consulta.where(Pedido.cliente_id == cliente_id)
    return db.scalars(consulta.order_by(Pedido.id.desc())).all()


@app.patch("/pedidos/{pedido_id}/estado", response_model=PedidoOut)
def cambiar_estado_pedido(pedido_id: int, data: EstadoPedidoIn, db: Session = Depends(get_db),
    _: Persona = Depends(solo("Administrador", "Empleado"))):
    pedido = buscar(db, Pedido, pedido_id, "Pedido")
    pedido.estado = data.estado

    db.commit()
    db.refresh(pedido)

    return pedido


@app.post("/contacto", status_code=201)
def enviar_mensaje(data: MensajeIn, db: Session = Depends(get_db)):

    db.add(Mensaje(**data.model_dump()))
    db.commit()

    return {"message": "Mensaje enviado correctamente"}