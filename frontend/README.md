# CrownWear

Sitio web desarrollado con React y Vite para una tienda de buzos y chaquetas.

## Desarrollo

```bash
npm install
npm run dev
```

## Produccion

```bash
npm run build
```

## Conexión con el backend

El frontend usa `http://localhost:8000` como dirección predeterminada de la API. Para cambiarla, crea `frontend/.env.local` con:

```env
VITE_API_URL=http://localhost:8000
```

Inicia el backend por separado y asegúrate de que su base de datos esté disponible antes de iniciar sesión o abrir el mercado y los dashboards.
