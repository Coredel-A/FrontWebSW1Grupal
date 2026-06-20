import { useState } from "react";
import { useForm } from "react-hook-form";
import { diagnosticosApi, DiagnosticoCreate } from "../../api/diagnosticosApi";

interface Props {
  idPaciente: number;
  onClose: () => void;
  onSuccess: () => void;
}

const TIPOS = ["preliminar", "confirmado", "diferencial"];
const inputCls =
  "w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white";

export default function DiagnosticoForm({ idPaciente, onClose, onSuccess }: Props) {
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DiagnosticoCreate>({ defaultValues: { tipo: "preliminar" } });

  const onSubmit = async (data: DiagnosticoCreate) => {
    setError(null);
    try {
      await diagnosticosApi.crear({ ...data, id_paciente: idPaciente });
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.detail || "No se pudo registrar el diagnóstico.");
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Nuevo diagnóstico</h4>
          <button onClick={onClose} className="text-xl text-gray-400 hover:text-gray-600">✕</button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600 dark:bg-red-950/20 dark:text-red-400">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Código CIE-10</label>
              <input {...register("codigo_cie10")} placeholder="Ej. J02" className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo</label>
              <select {...register("tipo")} className={inputCls}>
                {TIPOS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Descripción *</label>
            <textarea rows={3} {...register("descripcion", { required: "Requerido" })} className={inputCls} />
            {errors.descripcion && <p className="mt-1 text-xs text-red-500">{errors.descripcion.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Observaciones</label>
            <textarea rows={2} {...register("observaciones")} className={inputCls} />
          </div>
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
            <button type="button" onClick={onClose} className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">
              Cancelar
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50">
              {isSubmitting ? "Guardando…" : "Agregar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
