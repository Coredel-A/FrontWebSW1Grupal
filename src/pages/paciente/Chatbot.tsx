import { useState } from "react";
import { portalApi } from "../../api/portalApi";

interface Mensaje {
  de: "usuario" | "bot";
  texto: string;
}

export default function Chatbot() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    { de: "bot", texto: "Hola 👋 Puedo ayudarte con dudas sobre tu receta activa. Ante cualquier duda de salud, consulta siempre a tu médico." },
  ]);
  const [pregunta, setPregunta] = useState("");
  const [cargando, setCargando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const texto = pregunta.trim();
    if (!texto || cargando) return;
    setMensajes((m) => [...m, { de: "usuario", texto }]);
    setPregunta("");
    setCargando(true);
    try {
      const respuesta = await portalApi.chatbot(texto);
      setMensajes((m) => [...m, { de: "bot", texto: respuesta }]);
    } catch (err: any) {
      setMensajes((m) => [
        ...m,
        { de: "bot", texto: err.response?.data?.detail || "No pude responder en este momento. Intenta de nuevo." },
      ]);
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      {/* Botón flotante */}
      <button
        onClick={() => setAbierto((v) => !v)}
        className="fixed bottom-6 right-6 z-[998] flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-2xl text-white shadow-lg hover:bg-brand-700"
        title="Asistente"
      >
        {abierto ? "✕" : "💬"}
      </button>

      {/* Panel del chat */}
      {abierto && (
        <div className="fixed bottom-24 right-6 z-[998] flex h-[28rem] w-80 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
          <div className="bg-brand-600 px-4 py-3 text-sm font-semibold text-white">Asistente de tu receta</div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3">
            {mensajes.map((m, i) => (
              <div key={i} className={`flex ${m.de === "usuario" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                    m.de === "usuario"
                      ? "bg-brand-600 text-white"
                      : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                  }`}
                >
                  {m.texto}
                </div>
              </div>
            ))}
            {cargando && <div className="text-xs text-gray-400">El asistente está escribiendo…</div>}
          </div>

          <form onSubmit={enviar} className="flex gap-2 border-t border-gray-100 p-2 dark:border-gray-800">
            <input
              value={pregunta}
              onChange={(e) => setPregunta(e.target.value)}
              placeholder="Escribe tu pregunta…"
              className="w-full rounded-xl border border-gray-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
            />
            <button type="submit" disabled={cargando} className="rounded-xl bg-brand-600 px-3 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50">
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  );
}
