import { Link } from "react-router-dom";
import { useAuth } from "../../context/auth";

const Dashboard = () => {
  const { usuario } = useAuth();
  const secciones = [
    {
      titulo: "Productos",
      descripcion:
        usuario.rol === "Administrador"
          ? "Crea, edita y administra el catálogo."
          : "Consulta el catálogo y actualiza la disponibilidad.",
      to: "/dashboard/productos",
    },
    {
      titulo: "Pedidos",
      descripcion: "Consulta los pedidos y actualiza su estado.",
      to: "/dashboard/pedidos",
    },
    ...(usuario.rol === "Administrador"
      ? [
          {
            titulo: "Usuarios",
            descripcion: "Administra clientes y crea cuentas de personal.",
            to: "/dashboard/usuarios",
          },
        ]
      : []),
  ];

  return (
    <section>
      <h2 className="mb-5 text-3xl text-white">Panel de control</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {secciones.map((seccion) => (
          <Link
            key={seccion.to}
            to={seccion.to}
            className="rounded-xl border border-borde bg-tarjeta p-6 transition hover:border-acento"
          >
            <h3 className="text-2xl font-bold text-white">{seccion.titulo}</h3>
            <p className="mt-2 text-slate-400">{seccion.descripcion}</p>
            <span className="mt-5 inline-block font-semibold text-acento">
              Abrir sección →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default Dashboard;
