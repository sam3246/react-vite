import { useEffect, useState } from "react";
import { useAuth } from "../../context/auth";
import { apiRequest } from "../../services/api";

const formularioVacio = {
  nombre: "",
  categoria: "Buzos",
  descripcion: "",
  precio: "",
  imagen: "",
};

const Productos = () => {
  const { usuario } = useAuth();
  const [productos, setProductos] = useState([]);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [productoEditado, setProductoEditado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const esAdministrador = usuario.rol === "Administrador";

  useEffect(() => {
    const controller = new AbortController();
    apiRequest("/productos", { signal: controller.signal })
      .then(setProductos)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => setCargando(false));
    return () => controller.abort();
  }, []);

  const actualizarCampo = (event) => {
    setFormulario({ ...formulario, [event.target.name]: event.target.value });
  };

  const limpiarFormulario = () => {
    setFormulario(formularioVacio);
    setProductoEditado(null);
  };

  const guardarProducto = async (event) => {
    event.preventDefault();
    setError("");
    setMensaje("");
    setGuardando(true);
    const datos = { ...formulario, precio: Number(formulario.precio) };

    try {
      const producto = await apiRequest(
        productoEditado ? `/productos/${productoEditado.id}` : "/productos",
        {
          method: productoEditado ? "PUT" : "POST",
          user: usuario,
          body: JSON.stringify(datos),
        },
      );
      setProductos((actuales) =>
        productoEditado
          ? actuales.map((item) => (item.id === producto.id ? producto : item))
          : [...actuales, producto],
      );
      setMensaje(productoEditado ? "Producto actualizado." : "Producto creado.");
      limpiarFormulario();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setGuardando(false);
    }
  };

  const editarProducto = (producto) => {
    setProductoEditado(producto);
    setFormulario({
      nombre: producto.nombre,
      categoria: producto.categoria,
      descripcion: producto.descripcion,
      precio: String(producto.precio),
      imagen: producto.imagen,
    });
    setMensaje("");
    setError("");
  };

  const cambiarEstado = async (producto) => {
    setError("");
    setMensaje("");
    const estado = producto.estado === "Activo" ? "Inactivo" : "Activo";
    try {
      const actualizado = await apiRequest(`/productos/${producto.id}/estado`, {
        method: "PATCH",
        user: usuario,
        body: JSON.stringify({ estado }),
      });
      setProductos((actuales) =>
        actuales.map((item) => (item.id === actualizado.id ? actualizado : item)),
      );
      setMensaje(`Producto ${estado.toLowerCase()}.`);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const eliminarProducto = async (producto) => {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"?`)) return;
    setError("");
    setMensaje("");
    try {
      await apiRequest(`/productos/${producto.id}`, {
        method: "DELETE",
        user: usuario,
      });
      setProductos((actuales) => actuales.filter((item) => item.id !== producto.id));
      setMensaje("Producto eliminado.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section>
      <h2 className="mb-5 text-3xl text-white">Productos</h2>
      {error && <p role="alert" className="mb-4 text-red-400">{error}</p>}
      {mensaje && <p role="status" className="mb-4 text-green-400">{mensaje}</p>}

      {esAdministrador && (
        <form
          onSubmit={guardarProducto}
          className="mb-8 grid gap-4 rounded-xl border border-borde bg-tarjeta p-5 sm:grid-cols-2"
        >
          <h3 className="text-xl font-bold text-white sm:col-span-2">
            {productoEditado ? "Editar producto" : "Crear producto"}
          </h3>
          <label className="text-sm text-slate-300">
            Nombre
            <input
              name="nombre"
              value={formulario.nombre}
              onChange={actualizarCampo}
              minLength={2}
              maxLength={100}
              required
              className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-white"
            />
          </label>
          <label className="text-sm text-slate-300">
            Categoría
            <select
              name="categoria"
              value={formulario.categoria}
              onChange={actualizarCampo}
              className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-white"
            >
              <option value="Buzos">Buzos</option>
              <option value="Chaquetas">Chaquetas</option>
            </select>
          </label>
          <label className="text-sm text-slate-300">
            Precio (COP)
            <input
              name="precio"
              type="number"
              min="1"
              step="1"
              value={formulario.precio}
              onChange={actualizarCampo}
              required
              className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-white"
            />
          </label>
          <label className="text-sm text-slate-300">
            URL de imagen
            <input
              name="imagen"
              type="url"
              value={formulario.imagen}
              onChange={actualizarCampo}
              className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-white"
            />
          </label>
          <label className="text-sm text-slate-300 sm:col-span-2">
            Descripción
            <textarea
              name="descripcion"
              value={formulario.descripcion}
              onChange={actualizarCampo}
              rows="3"
              className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-white"
            />
          </label>
          <div className="flex gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={guardando}
              className="rounded-lg bg-acento px-4 py-2 font-bold text-fondo disabled:opacity-60"
            >
              {guardando ? "Guardando..." : productoEditado ? "Guardar cambios" : "Crear producto"}
            </button>
            {productoEditado && (
              <button
                type="button"
                onClick={limpiarFormulario}
                className="rounded-lg border border-borde px-4 py-2 text-slate-200"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}

      {cargando && <p className="text-slate-300">Cargando productos...</p>}
      {!cargando && productos.length === 0 && !error && (
        <p className="text-slate-400">No hay productos registrados.</p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {productos.map((producto) => (
          <article
            key={producto.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-borde bg-tarjeta p-5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-bold text-white">{producto.nombre}</h3>
                <span
                  className={`rounded-full px-2 py-1 text-xs ${
                    producto.estado === "Activo"
                      ? "bg-green-950 text-green-300"
                      : "bg-zinc-800 text-slate-400"
                  }`}
                >
                  {producto.estado}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-400">
                {producto.categoria} · ${Number(producto.precio).toLocaleString("es-CO")}
              </p>
              {producto.descripcion && (
                <p className="mt-2 text-sm text-slate-400">{producto.descripcion}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => cambiarEstado(producto)}
                className="rounded-lg border border-borde px-3 py-2 text-sm text-slate-200 hover:border-acento"
              >
                {producto.estado === "Activo" ? "Desactivar" : "Activar"}
              </button>
              {esAdministrador && (
                <>
                  <button
                    type="button"
                    onClick={() => editarProducto(producto)}
                    className="rounded-lg border border-borde px-3 py-2 text-sm text-slate-200 hover:border-acento"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => eliminarProducto(producto)}
                    className="rounded-lg border border-red-900 px-3 py-2 text-sm text-red-300 hover:bg-red-950"
                  >
                    Eliminar
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Productos;
