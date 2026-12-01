from datetime import date
from typing import ClassVar

from sqlalchemy import Date, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class PerfilMixin:
    id: Mapped[int] = mapped_column(primary_key=True)
    nombre: Mapped[str] = mapped_column(String(60))
    apellido: Mapped[str] = mapped_column(String(60))
    correo: Mapped[str] = mapped_column(String(100), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    estado: Mapped[str] = mapped_column(String(10), default="Activo")


class Cliente(PerfilMixin, Base):
    __tablename__ = "clientes"
    rol: ClassVar[str] = "Cliente"


class Administrador(PerfilMixin, Base):
    __tablename__ = "administradores"
    rol: ClassVar[str] = "Administrador"


class Empleado(PerfilMixin, Base):
    __tablename__ = "empleados"
    rol: ClassVar[str] = "Empleado"


class Producto(Base):
    __tablename__ = "productos"

    id: Mapped[int] = mapped_column(primary_key=True)
    nombre: Mapped[str] = mapped_column(String(100))
    categoria: Mapped[str] = mapped_column(String(20))
    descripcion: Mapped[str] = mapped_column(Text, default="")
    precio: Mapped[int] = mapped_column(Integer)
    estado: Mapped[str] = mapped_column(String(10), default="Activo")
    imagen: Mapped[str] = mapped_column(Text, default="")


class Pedido(Base):
    __tablename__ = "pedidos"

    id: Mapped[int] = mapped_column(primary_key=True)
    cliente_id: Mapped[int] = mapped_column(ForeignKey("clientes.id"))
    fecha: Mapped[date] = mapped_column(Date, default=date.today)
    estado: Mapped[str] = mapped_column(String(20), default="Realizado")
    items: Mapped[list["PedidoItem"]] = relationship(cascade="all, delete-orphan")


class PedidoItem(Base):
    __tablename__ = "pedido_items"

    id: Mapped[int] = mapped_column(primary_key=True)
    pedido_id: Mapped[int] = mapped_column(ForeignKey("pedidos.id", ondelete="CASCADE"))
    nombre: Mapped[str] = mapped_column(String(100))
    precio: Mapped[int] = mapped_column(Integer)
    cantidad: Mapped[int] = mapped_column(Integer)


class Mensaje(Base):
    __tablename__ = "mensajes"

    id: Mapped[int] = mapped_column(primary_key=True)
    nombre: Mapped[str] = mapped_column(String(60))
    correo: Mapped[str] = mapped_column(String(100))
    mensaje: Mapped[str] = mapped_column(Text)
    fecha: Mapped[date] = mapped_column(Date, default=date.today)
