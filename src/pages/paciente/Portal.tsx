import { useEffect, useState } from "react";
import { portalApi, RecetaActivaOut } from "../../api/portalApi";
import Chatbot from "./Chatbot";

export default function Portal() {
  const [data, setData] = useState<RecetaActivaOut | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    portalApi
      .recetaActiva()
      .then(setData)
      .catch(() => setData({ vinculado: false, mensaje: "No se pudo cargar tu información." }))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Mi receta activa</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">Tus indicaciones de tratamiento actuales.</p>
      </div>

      {cargando ? (
        <div className="py-10 text-center text-gray-500">Cargando…</div>
      ) : !data?.receta ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          {data?.mensaje || "No tienes recetas activas en este momento."}
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-medium text-gray-800 dark:text-gray-200">Receta #{data.receta.id_receta}</span>
            <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:bg-green-950/30 dark:text-green-400">
              {data.receta.estado}
            </span>
          </div>
          <ul className="space-y-3">
            {data.receta.medicamentos.map((m) => (
              <li key={m.id_receta_med} className="rounded-xl border border-gray-100 p-4 dark:border-gray-800">
                <p className="font-semibold text-gray-900 dark:text-white">
                  {m.medicamento?.nombre_generico || `Medicamento ${m.id_medicamento}`}
                  {m.medicamento?.nombre_comercial ? ` (${m.medicamento.nombre_comercial})` : ""}
                </p>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Tomar <strong>{m.dosis}</strong>, <strong>{m.frecuencia}</strong>, durante <strong>{m.duracion}</strong>
                  {m.via_administracion ? ` · vía ${m.via_administracion}` : ""}.
                </p>
                {m.indicaciones && <p className="mt-1 text-sm text-gray-500">{m.indicaciones}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-gray-400">
            Ante cualquier duda o malestar, consulta siempre a tu médico.
          </p>
        </div>
      )}

      {/* Chatbot flotante siempre visible */}
      <Chatbot />
    </div>
  );
}
