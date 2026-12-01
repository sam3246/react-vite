import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import { useAuth } from "../context/auth";

const enlacesPublicos = [
  { to: "/", texto: "Inicio" },
  { to: "/nosotros", texto: "Nuestra marca" },
  { to: "/contacto", texto: "Contacto" },
];

const claseEnlace = ({ isActive }) =>
  isActive
    ? "text-acento font-semibold"
    : "text-slate-300 hover:text-white";

const Header = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const enlaces = [
    ...enlacesPublicos,
    ...(usuario
      ? [
          usuario.rol === "Cliente"
            ? { to: "/mercado", texto: "Mercado" }
            : { to: "/dashboard", texto: "Dashboard" },
        ]
      : []),
  ];

  const salir = () => {
    cerrarSesion();
    setMenuAbierto(false);
    navigate("/");
  };

  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b-2 border-b-acento bg-fondo">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />

        <ul className="hidden items-center gap-6 md:flex">
          {enlaces.map((enlace) => (
            <li key={enlace.to}>
              <NavLink to={enlace.to} end className={claseEnlace}>
                {enlace.texto}
              </NavLink>
            </li>
          ))}
          {usuario ? (
            <li>
              <button
                type="button"
                onClick={salir}
                className="rounded-lg border border-borde px-4 py-2 font-semibold text-slate-200 hover:border-acento hover:text-white"
              >
                Cerrar sesión
              </button>
            </li>
          ) : (
            <li>
              <NavLink
                to="/login"
                className="rounded-lg bg-acento px-4 py-2 font-bold text-fondo shadow-lg shadow-acento/25 transition hover:bg-acento-claro"
              >
                Iniciar sesión
              </NavLink>
            </li>
          )}
        </ul>

        <button
          className="text-3xl text-white md:hidden"
          onClick={() => setMenuAbierto(!menuAbierto)}
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuAbierto}
        >
          {menuAbierto ? "✕" : "☰"}
        </button>
      </nav>

      {menuAbierto && (
        <ul className="flex flex-col gap-4 border-t border-borde bg-fondo px-4 py-4 md:hidden">
          {enlaces.map((enlace) => (
            <li key={enlace.to}>
              <NavLink
                to={enlace.to}
                end
                className={claseEnlace}
                onClick={() => setMenuAbierto(false)}
              >
                {enlace.texto}
              </NavLink>
            </li>
          ))}
          {usuario ? (
            <li>
              <button
                type="button"
                onClick={salir}
                className="font-semibold text-acento"
              >
                Cerrar sesión
              </button>
            </li>
          ) : (
            <li>
              <NavLink
                to="/login"
                className="font-semibold text-acento"
                onClick={() => setMenuAbierto(false)}
              >
                Iniciar sesión
              </NavLink>
            </li>
          )}
        </ul>
      )}
    </header>
  );
};

export default Header;
