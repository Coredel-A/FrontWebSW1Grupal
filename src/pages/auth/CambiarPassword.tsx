import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import authApi from "../../api/authApi";

interface FormValues {
  password_actual: string;
  password_nuevo: string;
  confirmar: string;
}

export default function CambiarPassword() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>();

  const passwordNuevo = watch("password_nuevo");

  const onSubmit = async (data: FormValues) => {
    setError(null);
    try {
      await authApi.post("/auth/cambiar-password", {
        password_actual: data.password_actual,
        password_nuevo: data.password_nuevo,
      });
      setOk(true);
      setTimeout(() => navigate("/"), 800);
    } catch (err: any) {
      setError(err.response?.data?.detail || "No se pudo cambiar la contraseña.");
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Cambiar contraseña</h3>
      <p className="mt-1 mb-5 text-sm text-gray-500 dark:text-gray-400">
        Por seguridad debes establecer una contraseña nueva antes de continuar.
      </p>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600 dark:bg-red-950/20 dark:text-red-400">
          ⚠️ {error}
        </div>
      )}
      {ok && (
        <div className="mb-4 rounded-xl bg-green-50 p-3 text-sm font-medium text-green-700 dark:bg-green-950/20 dark:text-green-400">
          ✅ Contraseña actualizada. Redirigiendo…
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Contraseña actual *
          </label>
          <input
            type="password"
            {...register("password_actual", { required: "Requerido" })}
            className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
          />
          {errors.password_actual && (
            <p className="mt-1 text-xs text-red-500">{errors.password_actual.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Contraseña nueva *
          </label>
          <input
            type="password"
            {...register("password_nuevo", {
              required: "Requerido",
              minLength: { value: 8, message: "Mínimo 8 caracteres" },
            })}
            className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
          />
          {errors.password_nuevo && (
            <p className="mt-1 text-xs text-red-500">{errors.password_nuevo.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Confirmar contraseña *
          </label>
          <input
            type="password"
            {...register("confirmar", {
              required: "Requerido",
              validate: (v) => v === passwordNuevo || "Las contraseñas no coinciden",
            })}
            className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
          />
          {errors.confirmar && <p className="mt-1 text-xs text-red-500">{errors.confirmar.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {isSubmitting ? "Guardando…" : "Cambiar contraseña"}
        </button>
      </form>
    </div>
  );
}
