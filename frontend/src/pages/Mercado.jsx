import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

const Mercado = () => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    apiRequest("/productos?solo_activos=true", { signal: controller.signal })
      .then(setProductos)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => setCargando(false));

    return () => controller.abort();
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <header className="mb-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-acento">
          CrownWear
        </p>
        <h1 className="mt-2 text-5xl text-white sm:text-6xl">Mercado</h1>
        <p className="mt-2 text-slate-400">Explora nuestra colección disponible.</p>
      </header>

      {cargando && <p className="text-center text-slate-300">Cargando productos...</p>}
      {error && <p role="alert" className="text-center text-red-400">{error}</p>}
      {!cargando && !error && productos.length === 0 && (
        <p className="text-center text-slate-400">Aún no hay productos disponibles.</p>
      )}

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {productos.map((producto) => (
          <article
            key={producto.id}
            className="overflow-hidden rounded-xl border border-borde bg-tarjeta"
          >
            {producto.imagen ? (
              <img
                src={producto.imagen}
                alt={producto.nombre}
                className="h-64 w-full object-cover"
              />
            ) : (
              <div className="grid h-64 place-items-center bg-fondo text-slate-500">
                Imagen no disponible
              </div>
            )}
            <div className="p-5">
              <p className="text-xs uppercase tracking-widest text-acento">
                {producto.categoria}
              </p>
              <h2 className="mt-2 text-3xl text-white">{producto.nombre}</h2>
              {producto.descripcion && (
                <p className="mt-2 text-sm text-slate-400">{producto.descripcion}</p>
              )}
              <p className="mt-4 text-xl font-bold text-white">
                ${Number(producto.precio).toLocaleString("es-CO")}
              </p>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
};

export default Mercado;
