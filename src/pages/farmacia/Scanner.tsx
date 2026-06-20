import { useState } from "react";
import { farmaciaApi, VerificacionOut } from "../../api/farmaciaApi";

const COLOR: Record<string, string> = {
  valida: "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400",
  dispensada: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  anulada: "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",
  integridad_fallida: "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",
  borrador: "bg-yellow-50 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400",
  no_encontrada: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

export default function Scanner() {
  const [codigo, setCodigo] = useState("");
  const [verif, setVerif] = useState<VerificacionOut | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const idDesdeCodigo = (txt: string): number | null => {
    const m = txt.trim().match(/^\d+/); // acepta "12" o "12|0xhash..."
    return m ? Number(m[0]) : null;
  };

  const verificar = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    setAviso(null);
    setVerif(null);
    const id = idDesdeCodigo(codigo);
    if (!id) {
      setError("Ingresa un código de receta válido.");
      return;
    }
    setCargando(true);
    try {
      setVerif(await farmaciaApi.verificar(id));
    } catch (err: any) {
      setError(err.response?.data?.detail || "No se pudo verificar la receta.");
    } finally {
      setCargando(false);
    }
  };

  const dispensar = async () => {
    if (!verif?.receta) return;
    try {
      await farmaciaApi.dispensar(verif.receta.id_receta);
      setAviso("✅ Dispensación confirmada.");
      setVerif(await farmaciaApi.verificar(verif.receta.id_receta));
    } catch (err: any) {
      setError(err.response?.data?.detail || "No se pudo dispensar.");
    }
  };

  const rechazar = async () => {
    if (!verif?.receta) return;
    const motivo = window.prompt("Motivo del rechazo:");
    if (!motivo) return;
    try {
      await farmaciaApi.rechazar(verif.receta.id_receta, motivo);
      setAviso("Dispensación rechazada. La receta permanece emitida.");
      setVerif(await farmaciaApi.verificar(verif.receta.id_receta));
    } catch (err: any) {
      setError(err.response?.data?.detail || "No se pudo rechazar.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Farmacia · Verificación de receta</h3>
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          Escanea el QR o ingresa el código de la receta para verificar su integridad en la blockchain.
        </p>
        <form onSubmit={verificar} className="flex gap-2">
          <input
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Código de receta (ej. 12)"
            className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
          />
          <button type="submit" disabled={cargando} className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50">
            {cargando ? "Verificando…" : "Verificar"}
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
        {aviso && <p className="mt-3 text-sm text-green-600">{aviso}</p>}
      </div>

      {verif && (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className={`mb-3 rounded-xl px-4 py-3 text-sm font-medium ${COLOR[verif.estado_verificacion] || COLOR.no_encontrada}`}>
            {verif.estado_verificacion === "valida" ? "✅ " : verif.estado_verificacion === "integridad_fallida" ? "⛔ " : "ℹ️ "}
            {verif.mensaje}
          </div>

          {verif.hash_receta && (
            <p className="mb-3 break-all font-mono text-xs text-gray-400">hash: {verif.hash_receta}</p>
          )}

          {verif.receta && (
            <div className="space-y-3">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                <span className="font-medium">Receta #{verif.receta.id_receta}</span> · estado: {verif.receta.estado}
                {typeof verif.receta.nivel_riesgo === "number" && ` · riesgo N${verif.receta.nivel_riesgo}`}
              </div>
              <table className="w-full text-left text-sm text-gray-600 dark:text-gray-400">
                <thead className="border-b border-gray-100 text-xs uppercase text-gray-500 dark:border-gray-700">
                  <tr>
                    <th className="py-2">Medicamento</th>
                    <th className="py-2">Dosis</th>
                    <th className="py-2">Frecuencia</th>
                    <th className="py-2">Duración</th>
                  </tr>
                </thead>
                <tbody>
                  {verif.receta.medicamentos.map((m) => (
                    <tr key={m.id_receta_med} className="border-b border-gray-50 dark:border-gray-800">
                      <td className="py-2">{m.medicamento?.nombre_generico || `#${m.id_medicamento}`}</td>
                      <td className="py-2">{m.dosis}</td>
                      <td className="py-2">{m.frecuencia}</td>
                      <td className="py-2">{m.duracion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {verif.puede_dispensar && (
                <div className="flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <button onClick={rechazar} className="rounded-xl border border-red-300 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/20">
                    Rechazar
                  </button>
                  <button onClick={dispensar} className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700">
                    Confirmar dispensación
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
