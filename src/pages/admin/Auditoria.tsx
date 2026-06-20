import { useEffect, useState } from "react";
import { adminApi, AuditoriaOut, MetricasOut } from "../../api/adminApi";

const Metrica = ({ label, valor, color }: { label: string; valor: string | number; color: string }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <p className="text-xs uppercase text-gray-400">{label}</p>
    <p className={`mt-1 text-2xl font-semibold ${color}`}>{valor}</p>
  </div>
);

export default function Auditoria() {
  const [metricas, setMetricas] = useState<MetricasOut | null>(null);
  const [logs, setLogs] = useState<AuditoriaOut[]>([]);
  const [accion, setAccion] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargar = async (filtroAccion?: string) => {
    setCargando(true);
    try {
      const [m, l] = await Promise.all([
        adminApi.metricas(),
        adminApi.auditoria(filtroAccion ? { accion: filtroAccion } : {}),
      ]);
      setMetricas(m);
      setLogs(l);
    } catch (e) {
      console.error(e);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Auditoría y reportes</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">Métricas del sistema y registro inalterable de acciones.</p>
      </div>

      {/* Métricas */}
      {metricas && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <Metrica label="Recetas" valor={metricas.total_recetas} color="text-gray-900 dark:text-white" />
          <Metrica label="Emitidas" valor={metricas.recetas_emitidas} color="text-blue-600" />
          <Metrica label="Bloqueadas (N3)" valor={metricas.recetas_bloqueadas_riesgo} color="text-red-600" />
          <Metrica label="Dispensadas" valor={metricas.recetas_dispensadas} color="text-green-600" />
          <Metrica label="Anuladas" valor={metricas.recetas_anuladas} color="text-orange-600" />
          <Metrica
            label="IA prom. (ms)"
            valor={metricas.tiempo_promedio_ia_ms ? Math.round(metricas.tiempo_promedio_ia_ms) : "—"}
            color="text-purple-600"
          />
        </div>
      )}

      {/* Filtro + tabla de auditoría */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            cargar(accion.trim() || undefined);
          }}
          className="mb-4 flex gap-2"
        >
          <input
            value={accion}
            onChange={(e) => setAccion(e.target.value)}
            placeholder="Filtrar por acción (ej. EMISION_RECETA)"
            className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
          />
          <button type="submit" className="rounded-xl bg-gray-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-900 dark:bg-gray-700">
            Filtrar
          </button>
        </form>

        {cargando ? (
          <div className="py-8 text-center text-gray-500">Cargando…</div>
        ) : (
          <div className="max-w-full overflow-x-auto">
            <table className="w-full table-auto text-left text-sm text-gray-500 dark:text-gray-400">
              <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Acción</th>
                  <th className="px-4 py-3">Tabla</th>
                  <th className="px-4 py-3">Usuario</th>
                  <th className="px-4 py-3">Registro</th>
                  <th className="px-4 py-3">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {logs.map((a) => (
                  <tr key={a.id_auditoria}>
                    <td className="px-4 py-3 text-xs">{a.fecha_accion ? new Date(a.fecha_accion).toLocaleString() : "—"}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                        {a.accion}
                      </span>
                    </td>
                    <td className="px-4 py-3">{a.tabla_afectada || "—"}</td>
                    <td className="px-4 py-3">{a.id_usuario ?? "—"}</td>
                    <td className="px-4 py-3">{a.id_registro ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs">{a.ip_origen || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {logs.length === 0 && <div className="py-8 text-center text-gray-400">Sin registros de auditoría.</div>}
          </div>
        )}
      </div>
    </div>
  );
}
