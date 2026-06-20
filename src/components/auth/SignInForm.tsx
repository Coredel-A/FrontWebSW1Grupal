import { useState } from "react";
import { Link, useNavigate } from "react-router"; // Modificado para usar react-router nativo
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import { useAuth } from "../../hooks/useAuth";
import authApi from "../../api/authApi";

export default function SignInForm() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Estados para controlar los inputs de la plantilla
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);

  // Estados de control HTTP y UX
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!correo.trim() || !password.trim()) {
      setError("Por favor, introduce tu correo y contraseña.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Petición al backend en Docker
      const response = await authApi.post("/auth/login", {
        correo: correo,
        password: password,
      });

      const { access_token, requiere_cambio_password } = response.data;

      // Almacenamos el token e inicializamos el estado global
      login(access_token);

      // Si es el primer ingreso forzamos el cambio de contraseña; si no, la ruta "/"
      // redirige automáticamente al panel del rol (RootRedirect).
      if (requiere_cambio_password) {
        navigate("/cambiar-password");
      } else {
        navigate("/");
      }
    } catch (err: any) {
      if (err.response && err.response.status === 401) {
        setError("El correo electrónico o la contraseña son incorrectos.");
      } else {
        setError("Error de comunicación con el servidor de PHARMAGNOSTIC.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="w-full max-w-md pt-10 mx-auto">
        <Link
          to="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5" />
          Volver al inicio
        </Link>
      </div>
      
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              PHARMAGNOSTIC AI
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Introduce tus credenciales para acceder al entorno clínico de control.
            </p>
          </div>

          <div>
            {/* Botones de Terceros (Google/X) - Deshabilitados para el entorno de seguridad hospitalaria */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 opacity-40 pointer-events-none">
              <button type="button" className="inline-flex items-center justify-center gap-3 py-3 text-sm font-normal text-gray-700 transition-colors bg-gray-100 rounded-lg px-7 dark:bg-white/5 dark:text-white/90">
                Google Access
              </button>
              <button type="button" className="inline-flex items-center justify-center gap-3 py-3 text-sm font-normal text-gray-700 transition-colors bg-gray-100 rounded-lg px-7 dark:bg-white/5 dark:text-white/90">
                X Access
              </button>
            </div>

            <div className="relative py-3 sm:py-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-800"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="p-2 text-gray-400 bg-white dark:bg-gray-900 sm:px-5 sm:py-2">
                  Credenciales del Sistema
                </span>
              </div>
            </div>

            {/* Cuadro de Alerta de Error */}
            {error && (
              <div className="mb-5 p-3 rounded-lg bg-error-500/10 border-l-4 border-error-500 text-error-600 dark:text-error-400 text-sm font-medium animate-pulse">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                {/* Bloque Email */}
                <div>
                  <Label>
                    Correo Hospitalario <span className="text-error-500">*</span>{" "}
                  </Label>
                  <Input 
                    type="email"
                    placeholder="admin@pharmagnostic.com" 
                    value={correo}
                    onChange={(event) => setCorreo(event.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                {/* Bloque Contraseña */}
                <div>
                  <Label>
                    Contraseña de Acceso <span className="text-error-500">*</span>{" "}
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Introduce tu contraseña"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      disabled={isSubmitting}
                    />
                    <span
                      onClick={() => !isSubmitting && setShowPassword(!showPassword)}
                      className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                    >
                      {showPassword ? (
                        <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      ) : (
                        <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox checked={isChecked} onChange={setIsChecked} />
                    <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-400">
                      Mantener sesión iniciada
                    </span>
                  </div>
                  <span className="text-sm text-gray-400 cursor-not-allowed">
                    ¿Olvidó su contraseña?
                  </span>
                </div>

                {/* Botón de Enviar */}
                <div>
                  <button 
                    className="w-full flex justify-center items-center py-3 px-7 text-sm font-normal text-white bg-brand-500 rounded-lg shadow-theme-xs transition-colors hover:bg-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed" 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Autenticando..." : "Iniciar Sesión"}
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-5 text-center sm:text-left">
              <p className="text-sm font-normal text-gray-700 dark:text-gray-400">
                Portal de uso exclusivo institucional.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}