import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { pacientesApi, PacienteCreate } from "../../api/pacientesApi";

type FormValues = PacienteCreate;

const FUNCIONES = ["normal", "leve", "moderada", "severa"];
const inputCls =
  "w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800";

export default function PacienteForm() {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>();

  useEffect(() => {
    if (isEditing) {
      pacientesApi
        .obtener(Number(id))
        .then((p) => reset(p as FormValues))
        .catch(() => setError("No se pudo cargar el paciente."));
    }
  }, [id, isEditing, reset]);

  const onSubmit = async (data: FormValues) => {
    setError(null);
    // Normaliza campos vacíos opcionales a undefined y peso a número
    const payload: any = { ...data };
    if (payload.peso_kg === "" || payload.peso_kg === null) delete payload.peso_kg;
    else if (payload.peso_kg != null) payload.peso_kg = Number(payload.peso_kg);

    try {
      if (isEditing) {
        delete payload.ci; // CI inmutable
        const p = await pacientesApi.actualizar(Number(id), payload);
        navigate(`/medico/pacientes/${p.id_paciente}`);
      } else {
        const p = await pacientesApi.crear(payload);
        navigate(`/medico/pacientes/${p.id_paciente}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || "No se pudo guardar el paciente.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <h3 className="mb-1 text-lg font-semibold text-gray-900 dark:text-white">
        {isEditing ? "Editar paciente" : "Registrar paciente"}
      </h3>
      <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">
        Datos personales y clínicos del paciente.{isEditing ? " El CI no es editable." : ""}
      </p>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600 dark:bg-red-950/20 dark:text-red-400">
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre *</label>
            <input {...register("nombre", { required: "Requerido" })} className={inputCls} />
            {errors.nombre && <p className="mt-1 text-xs text-red-500">{errors.nombre.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Apellido *</label>
            <input {...register("apellido", { required: "Requerido" })} className={inputCls} />
            {errors.apellido && <p className="mt-1 text-xs text-red-500">{errors.apellido.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">CI *</label>
            <input {...register("ci", { required: "Requerido" })} disabled={isEditing} className={inputCls} />
            {errors.ci && <p className="mt-1 text-xs text-red-500">{errors.ci.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Fecha de nacimiento *
            </label>
            <input type="date" {...register("fecha_nacimiento", { required: "Requerido" })} className={inputCls} />
            {errors.fecha_nacimiento && (
              <p className="mt-1 text-xs text-red-500">{errors.fecha_nacimiento.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Sexo</label>
            <select {...register("sexo")} className={inputCls}>
              <option value="">—</option>
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Peso (kg)</label>
            <input type="number" step="0.1" {...register("peso_kg")} className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Teléfono</label>
            <input {...register("telefono")} className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Correo</label>
            <input {...register("correo")} className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Función renal</label>
            <select {...register("funcion_renal")} className={inputCls}>
              <option value="">—</option>
              {FUNCIONES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Función hepática</label>
            <select {...register("funcion_hepatica")} className={inputCls}>
              <option value="">—</option>
              {FUNCIONES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Alergias</label>
          <textarea rows={2} {...register("alergias")} className={inputCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Observaciones / antecedentes
          </label>
          <textarea rows={3} {...register("observaciones")} className={inputCls} />
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {isSubmitting ? "Guardando…" : isEditing ? "Guardar cambios" : "Registrar"}
          </button>
        </div>
      </form>
    </div>
  );
}
