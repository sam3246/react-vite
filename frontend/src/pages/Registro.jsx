import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import InputField from "../components/InputField";
import Button from "../components/Button";
import { rutaInicial, useAuth } from "../context/auth";
import { apiRequest } from "../services/api";

const Registro = () => {
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [hayError, setHayError] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const manejarEnvio = async (e) => {
    e.preventDefault();

    if (contrasena !== confirmar) {
      setHayError(true);
      setMensaje("Las contraseñas no coinciden");
      return;
    }

    setEnviando(true);
    setMensaje("");
    try {
      await apiRequest("/registro", {
        method: "POST",
        body: JSON.stringify({ nombre, apellido, correo, password: contrasena }),
      });
      const usuario = await iniciarSesion({ correo, password: contrasena });
      navigate(rutaInicial(usuario), { replace: true });
    } catch (error) {
      setHayError(true);
      setMensaje(error.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AuthCard titulo="Crear una cuenta" subtitulo="Únete a CrownWear y entérate primero de cada lanzamiento">
      <form onSubmit={manejarEnvio} className="space-y-4">
        <InputField
          id="nombre"
          label="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Tu nombre"
          minLength={2}
          maxLength={60}
          autoComplete="given-name"
        />
        <InputField
          id="apellido"
          label="Apellido"
          value={apellido}
          onChange={(e) => setApellido(e.target.value)}
          placeholder="Tu apellido"
          minLength={2}
          maxLength={60}
          autoComplete="family-name"
        />
        <InputField
          id="correo"
          label="Correo electrónico"
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="tucorreo@ejemplo.com"
          maxLength={100}
          autoComplete="email"
        />
        <InputField
          id="contrasena"
          label="Contraseña"
          type="password"
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
          placeholder="••••••••"
          minLength={10}
          maxLength={45}
          autoComplete="new-password"
        />
        <InputField
          id="confirmar"
          label="Confirmar contraseña"
          type="password"
          value={confirmar}
          onChange={(e) => setConfirmar(e.target.value)}
          placeholder="••••••••"
          minLength={10}
          maxLength={45}
          autoComplete="new-password"
        />

        <Button type="submit" disabled={enviando}>
          {enviando ? "Creando cuenta..." : "Registrarme"}
        </Button>

        {mensaje && (
          <p role="alert" className={`text-center text-sm ${hayError ? "text-red-400" : "text-green-400"}`}>
            {mensaje}
          </p>
        )}
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        ¿Ya tienes cuenta?{" "}
        <Link to="/login" className="font-semibold text-acento hover:underline">
          Iniciar sesión
        </Link>
      </p>
    </AuthCard>
  );
};

export default Registro;
