import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { medicamentosApi, MedicamentoOut, MedicamentoCreate } from "../../api/medicamentosApi";

const VIAS = ["Oral", "Intravenosa", "Subcutánea", "Intramuscular", "Tópica", "Inhalatoria"];
const inputCls =
  "w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white";

function MedicamentoModal({
  medicamento,
  onClose,
  onSuccess,
}: {
  medicamento: MedicamentoOut | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const isEditing = !!medicamento;
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MedicamentoCreate>({ defaultValues: medicamento || {} });

  const onSubmit = async (data: MedicamentoCreate) => {
    setError(null);
    try {
      if (isEditing) await medicamentosApi.actualizar(medicamento!.id_medicamento, data);
      else await medicamentosApi.crear(data);
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.detail || "No se pudo guardar el medicamento.");
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-100 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEditing ? "Editar medicamento" : "Nuevo medicamento"}
          </h4>
          <button onClick={onClose} className="text-xl text-gray-400 hover:text-gray-600">✕</button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600 dark:bg-red-950/20 dark:text-red-400">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre genérico *</label>
              <input {...register("nombre_generico", { required: "Requerido" })} className={inputCls} />
              {errors.nombre_generico && <p className="mt-1 text-xs text-red-500">{errors.nombre_generico.message}</p>}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre comercial</label>
              <input {...register("nombre_comercial")} className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Grupo farmacológico</label>
              <input {...register("grupo_farmacologico")} className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Presentación</label>
              <input {...register("presentacion")} className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Concentración</label>
              <input {...register("concentracion")} className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Vía de administración</label>
              <select {...register("via_administracion")} className={inputCls}>
                <option value="">—</option>
                {VIAS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Descripción (contraindicaciones, interacciones, ajustes renales/hepáticos)
            </label>
            <textarea rows={5} {...register("descripcion")} className={inputCls} />
            <p className="mt-1 text-xs text-gray-400">Este texto alimentará el RAG del vademécum (Sprint 2).</p>
          </div>
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
            <button type="button" onClick={onClose} className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">
              Cancelar
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50">
              {isSubmitting ? "Guardando…" : isEditing ? "Guardar" : "Registrar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Medicamentos() {
  const [items, setItems] = useState<MedicamentoOut[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [seleccionado, setSeleccionado] = useState<MedicamentoOut | null>(null);

  const cargar = async (q?: string) => {
    try {
      setLoading(true);
      setItems(await medicamentosApi.listar(q));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const toggle = async (m: MedicamentoOut) => {
    try {
      await medicamentosApi.toggleEstado(m.id_medicamento);
      setItems((prev) =>
        prev.map((x) => (x.id_medicamento === m.id_medicamento ? { ...x, activo: !x.activo } : x))
      );
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Catálogo de Medicamentos</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Catálogo maestro usado en las recetas.</p>
        </div>
        <button
          onClick={() => {
            setSeleccionado(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
        >
          ➕ Nuevo medicamento
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          cargar(busqueda.trim() || undefined);
        }}
        className="mb-5 flex gap-2"
      >
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por nombre o grupo…"
          className={inputCls}
        />
        <button type="submit" className="rounded-xl bg-gray-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-900 dark:bg-gray-700">
          Buscar
        </button>
      </form>

      {loading ? (
        <div className="py-10 text-center text-gray-500">Cargando catálogo…</div>
      ) : (
        <div className="max-w-full overflow-x-auto">
          <table className="w-full table-auto text-left text-sm text-gray-500 dark:text-gray-400">
            <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
              <tr>
                <th className="px-5 py-3">Genérico</th>
                <th className="px-5 py-3">Comercial</th>
                <th className="px-5 py-3">Grupo</th>
                <th className="px-5 py-3">Vía</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {items.map((m) => (
                <tr key={m.id_medicamento} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                  <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">{m.nombre_generico}</td>
                  <td className="px-5 py-4">{m.nombre_comercial || "—"}</td>
                  <td className="px-5 py-4">{m.grupo_farmacologico || "—"}</td>
                  <td className="px-5 py-4">{m.via_administracion || "—"}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        m.activo
                          ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400"
                          : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400"
                      }`}
                    >
                      {m.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="space-x-3 px-5 py-4 text-right">
                    <button
                      onClick={() => {
                        setSeleccionado(m);
                        setModalOpen(true);
                      }}
                      className="text-xs font-medium text-brand-600 hover:text-brand-700"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => toggle(m)}
                      className={`text-xs font-medium ${
                        m.activo ? "text-red-600 hover:text-red-700" : "text-green-600 hover:text-green-700"
                      }`}
                    >
                      {m.activo ? "Desactivar" : "Activar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && <div className="py-8 text-center text-gray-400">El catálogo está vacío.</div>}
        </div>
      )}

      {modalOpen && (
        <MedicamentoModal
          medicamento={seleccionado}
          onClose={() => setModalOpen(false)}
          onSuccess={() => {
            setModalOpen(false);
            cargar();
          }}
        />
      )}
    </div>
  );
}
