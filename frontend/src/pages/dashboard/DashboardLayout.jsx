import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/auth";

const DashboardLayout = () => {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const enlaces = [
    { to: "/dashboard", texto: "Resumen", end: true },
    { to: "/dashboard/productos", texto: "Productos" },
    { to: "/dashboard/pedidos", texto: "Pedidos" },
    ...(usuario.rol === "Administrador"
      ? [{ to: "/dashboard/usuarios", texto: "Usuarios" }]
      : []),
  ];

  const salir = () => {
    cerrarSesion();
    navigate("/");
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="flex flex-col gap-4 rounded-xl border border-borde bg-tarjeta p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">Panel de {usuario.rol.toLowerCase()}</p>
          <h1 className="text-4xl text-white">
            Hola, {usuario.nombre}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/"
            className="rounded-lg bg-acento px-4 py-2 text-center font-bold text-fondo transition hover:bg-acento-claro"
          >
            Volver a la página
          </Link>
          <button
            type="button"
            onClick={salir}
            className="rounded-lg border border-borde px-4 py-2 font-semibold text-slate-200 hover:border-acento hover:text-white"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <nav
        aria-label="Secciones del dashboard"
        className="my-6 flex flex-wrap gap-2 border-b border-borde pb-4"
      >
        {enlaces.map((enlace) => (
          <NavLink
            key={enlace.to}
            to={enlace.to}
            end={enlace.end}
            className={({ isActive }) =>
              `rounded-lg px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-acento text-fondo"
                  : "text-slate-300 hover:bg-tarjeta hover:text-white"
              }`
            }
          >
            {enlace.texto}
          </NavLink>
        ))}
      </nav>

      <Outlet />
    </main>
  );
};

export default DashboardLayout;
