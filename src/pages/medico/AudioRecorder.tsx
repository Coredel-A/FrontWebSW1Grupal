import { useRef, useState } from "react";
import { audioApi } from "../../api/audioApi";

interface Props {
  idReceta: number;
  onTranscripcion?: (texto: string) => void;
}

export default function AudioRecorder({ idReceta, onTranscripcion }: Props) {
  const [grabando, setGrabando] = useState(false);
  const [estado, setEstado] = useState<string>(""); // procesando, completado, error
  const [transcripcion, setTranscripcion] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const iniciar = async () => {
    setError(null);
    setTranscripcion("");
    setEstado("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        await subir(blob);
      };
      mr.start();
      mediaRef.current = mr;
      setGrabando(true);
    } catch {
      setError("No se pudo acceder al micrófono. Revisa los permisos del navegador.");
    }
  };

  const detener = () => {
    mediaRef.current?.stop();
    setGrabando(false);
  };

  const subir = async (blob: Blob) => {
    setEstado("procesando");
    try {
      const audio = await audioApi.subir(idReceta, blob);
      poll(audio.id_audio);
    } catch (e: any) {
      setError(e.response?.data?.detail || "Error al subir el audio.");
      setEstado("error");
    }
  };

  const poll = (idAudio: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(async () => {
      try {
        const a = await audioApi.estado(idAudio);
        setEstado(a.estado_procesamiento);
        if (a.estado_procesamiento === "completado") {
          if (timerRef.current) clearInterval(timerRef.current);
          setTranscripcion(a.transcripcion || "");
          onTranscripcion?.(a.transcripcion || "");
        } else if (a.estado_procesamiento === "error") {
          if (timerRef.current) clearInterval(timerRef.current);
          setError("No fue posible procesar el audio. Puedes reintentar la grabación o continuar sin audio.");
        }
      } catch {
        if (timerRef.current) clearInterval(timerRef.current);
        setError("Error consultando el estado del audio.");
      }
    }, 2000);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Dictado clínico (audio)</h4>
        {!grabando ? (
          <button
            onClick={iniciar}
            disabled={estado === "procesando"}
            className="rounded-xl bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            🎙️ Grabar
          </button>
        ) : (
          <button onClick={detener} className="animate-pulse rounded-xl bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700">
            ⏹️ Detener
          </button>
        )}
      </div>

      {estado === "procesando" && (
        <p className="text-sm text-gray-500">⏳ Transcribiendo el audio… (puede tardar unos segundos)</p>
      )}
      {error && <p className="text-sm text-red-500">{error}</p>}
      {transcripcion && (
        <div className="mt-2 rounded-xl bg-gray-50 p-3 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">
          <span className="text-xs font-semibold uppercase text-gray-400">Transcripción</span>
          <p className="mt-1">{transcripcion}</p>
        </div>
      )}
      <p className="mt-2 text-xs text-gray-400">
        La transcripción se compara con la receta digital al ejecutar la validación con IA.
      </p>
    </div>
  );
}
