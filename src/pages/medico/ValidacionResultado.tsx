import { ValidacionOut } from "../../api/validacionesApi";

const NIVELES: Record<number, { label: string; clase: string; punto: string }> = {
  0: { label: "Nivel 0 · Sin hallazgos relevantes", clase: "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400", punto: "bg-green-600" },
  1: { label: "Nivel 1 · Hallazgos informativos", clase: "bg-yellow-50 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400", punto: "bg-yellow-500" },
  2: { label: "Nivel 2 · Requiere vigilancia", clase: "bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400", punto: "bg-orange-500" },
  3: { label: "Nivel 3 · Riesgo crítico", clase: "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400", punto: "bg-red-600" },
};

function colorAlerta(nivel?: number) {
  return NIVELES[nivel ?? 0]?.clase || NIVELES[0].clase;
}

export default function ValidacionResultado({ validacion }: { validacion: ValidacionOut }) {
  const nivel = validacion.nivel_riesgo ?? 0;
  const info = NIVELES[nivel] || NIVELES[0];

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold text-gray-900 dark:text-white">Resultado de la validación IA</h4>
        <span className="text-xs text-gray-400">
          {validacion.modelo_usado} · {validacion.tiempo_respuesta_ms} ms
        </span>
      </div>

      <div className={`mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${info.clase}`}>
        <span className={`h-2 w-2 rounded-full ${info.punto}`} />
        {info.label}
      </div>

      {nivel === 3 && (
        <div className="mb-4 rounded-xl border-l-4 border-red-500 bg-red-50 p-3 text-sm font-medium text-red-700 dark:bg-red-950/20 dark:text-red-400">
          ⛔ Riesgo crítico: la emisión de la receta queda bloqueada. Corrige el medicamento problemático y vuelve a validar.
        </div>
      )}

      {validacion.justificacion && (
        <p className="mb-4 text-sm text-gray-700 dark:text-gray-300">{validacion.justificacion}</p>
      )}

      {validacion.alertas.length === 0 ? (
        <p className="text-sm text-gray-400">Sin alertas individuales.</p>
      ) : (
        <ul className="space-y-2">
          {validacion.alertas.map((a) => (
            <li key={a.id_alerta} className={`rounded-xl px-3 py-2 text-sm ${colorAlerta(a.nivel)}`}>
              <span className="mr-2 rounded-full bg-black/10 px-2 py-0.5 text-xs font-semibold uppercase dark:bg-white/10">
                {a.tipo_alerta} · N{a.nivel ?? 0}
              </span>
              {a.descripcion}
              {a.recomendacion && <div className="mt-1 text-xs italic">Recomendación: {a.recomendacion}</div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
