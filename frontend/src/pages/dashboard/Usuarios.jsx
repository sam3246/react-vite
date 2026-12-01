import { useEffect, useState } from "react";
import { useAuth } from "../../context/auth";
import { apiRequest } from "../../services/api";

const formularioVacio = {
  nombre: "",
  apellido: "",
  correo: "",
  password: "",
  rol: "Empleado",
};

const Usuarios = () => {
  const { usuario } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    apiRequest("/usuarios", { user: usuario, signal: controller.signal })
      .then(setUsuarios)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => setCargando(false));
    return () => controller.abort();
  }, [usuario]);

  const actualizarCampo = (event) => {
    setFormulario({ ...formulario, [event.target.name]: event.target.value });
  };

  const crearPersonal = async (event) => {
    event.preventDefault();
    setError("");
    setMensaje("");
    setGuardando(true);
    try {
      await apiRequest("/usuarios/personal", {
        method: "POST",
        user: usuario,
        body: JSON.stringify(formulario),
      });
      setFormulario(formularioVacio);
      setMensaje("Cuenta de personal creada.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (persona) => {
    setError("");
    setMensaje("");
    const estado = persona.estado === "Activo" ? "Inactivo" : "Activo";
    try {
      const actualizado = await apiRequest(
        `/usuarios/${persona.rol}/${persona.id}/estado`,
        {
          method: "PATCH",
          user: usuario,
          body: JSON.stringify({ estado }),
        },
      );
      setUsuarios((actuales) =>
        actuales.map((item) => (item.id === actualizado.id ? actualizado : item)),
      );
      setMensaje(`Cuenta ${estado.toLowerCase()}.`);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section>
      <h2 className="mb-5 text-3xl text-white">Usuarios</h2>
      {error && <p role="alert" className="mb-4 text-red-400">{error}</p>}
      {mensaje && <p role="status" className="mb-4 text-green-400">{mensaje}</p>}

      <form
        onSubmit={crearPersonal}
        className="mb-8 grid gap-4 rounded-xl border border-borde bg-tarjeta p-5 sm:grid-cols-2"
      >
        <h3 className="text-xl font-bold text-white sm:col-span-2">
          Crear cuenta de personal
        </h3>
        <label className="text-sm text-slate-300">
          Nombre
          <input
            name="nombre"
            value={formulario.nombre}
            onChange={actualizarCampo}
            minLength={2}
            maxLength={60}
            required
            className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-white"
          />
        </label>
        <label className="text-sm text-slate-300">
          Apellido
          <input
            name="apellido"
            value={formulario.apellido}
            onChange={actualizarCampo}
            minLength={2}
            maxLength={60}
            required
            className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-white"
          />
        </label>
        <label className="text-sm text-slate-300">
          Correo electrónico
          <input
            name="correo"
            type="email"
            value={formulario.correo}
            onChange={actualizarCampo}
            maxLength={100}
            autoComplete="email"
            required
            className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-white"
          />
        </label>
        <label className="text-sm text-slate-300">
          Rol
          <select
            name="rol"
            value={formulario.rol}
            onChange={actualizarCampo}
            className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-white"
          >
            <option value="Empleado">Empleado</option>
            <option value="Administrador">Administrador</option>
          </select>
        </label>
        <label className="text-sm text-slate-300 sm:col-span-2">
          Contraseña (mínimo 10 caracteres)
          <input
            name="password"
            type="password"
            value={formulario.password}
            onChange={actualizarCampo}
            minLength={10}
            maxLength={45}
            autoComplete="new-password"
            required
            className="mt-1 w-full rounded-lg border border-borde bg-fondo px-3 py-2 text-white"
          />
        </label>
        <button
          type="submit"
          disabled={guardando}
          className="rounded-lg bg-acento px-4 py-2 font-bold text-fondo disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
        >
          {guardando ? "Creando..." : "Crear cuenta"}
        </button>
      </form>

      <h3 className="mb-4 text-xl font-bold text-white">Clientes</h3>
      {cargando && <p className="text-slate-300">Cargando usuarios...</p>}
      {!cargando && usuarios.length === 0 && !error && (
        <p className="text-slate-400">No hay clientes registrados.</p>
      )}
      <div className="space-y-3">
        {usuarios.map((persona) => (
          <article
            key={`${persona.rol}-${persona.id}`}
            className="flex flex-col justify-between gap-3 rounded-xl border border-borde bg-tarjeta p-4 sm:flex-row sm:items-center"
          >
            <div>
              <h4 className="font-semibold text-white">
                {persona.nombre} {persona.apellido}
              </h4>
              <p className="text-sm text-slate-400">{persona.correo}</p>
              <p className="text-xs text-slate-500">{persona.rol} · {persona.estado}</p>
            </div>
            <button
              type="button"
              onClick={() => cambiarEstado(persona)}
              className="rounded-lg border border-borde px-3 py-2 text-sm text-slate-200 hover:border-acento"
            >
              {persona.estado === "Activo" ? "Desactivar cuenta" : "Activar cuenta"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Usuarios;
