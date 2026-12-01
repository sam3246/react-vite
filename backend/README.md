# Backend CrownWear

## Ejecución local

Ejecuta estos comandos desde la carpeta `backend`:

```powershell
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn main:app --reload
```

La API estará disponible en `http://127.0.0.1:8000`; la documentación interactiva está en `/docs`.

## Despliegue

Configura `DATABASE_URL`, `ADMIN_CORREO`, `ADMIN_PASSWORD`, `EMPLEADO_CORREO`, `EMPLEADO_PASSWORD` y `FRONTEND_ORIGINS` en las variables de entorno del proveedor. Los correos y contraseñas de las cuentas iniciales son obligatorios; el backend no crea cuentas con contraseñas predeterminadas. `FRONTEND_ORIGINS` debe contener el origen público del frontend, por ejemplo `https://tienda.example.com`. La base de datos debe aceptar conexiones desde el servicio desplegado. No publiques `.env` ni subas sus secretos al repositorio.

Usa `pip install -r requirements.txt` como comando de instalación y, en un proveedor Linux que inyecte `PORT`, como comando de inicio:

```bash
uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}
```

El archivo `render.yaml` contiene esta configuración para Render. Define allí las variables marcadas como secretas en el panel de Render; no guardes sus valores en ese archivo.

## Restablecer una contraseña

Si un login responde con `500` y el log muestra `ValueError: Invalid salt`, la cuenta tiene un hash inválido. Desde la carpeta `backend`, ejecuta:

```powershell
python restablecer_password.py
```

El programa solicita el correo de la cuenta y la nueva contraseña sin mostrarla en pantalla. Comprueba que `DATABASE_URL` apunte a la base correcta antes de ejecutarlo.
