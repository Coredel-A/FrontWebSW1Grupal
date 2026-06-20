import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { pacientesApi, PacienteOut, DiagnosticoOut } from "../../api/pacientesApi";
import { medicamentosApi, MedicamentoOut } from "../../api/medicamentosApi";
import { recetasApi, RecetaOut } from "../../api/recetasApi";
import { validacionesApi, ValidacionOut } from "../../api/validacionesApi";
import AudioRecorder from "./AudioRecorder";
import ValidacionResultado from "./ValidacionResultado";

interface ItemLocal {
  id_medicamento: number;
  nombre: string;
  dosis: string;
  frecuencia: string;
  duracion: string;
  via_administracion?: string;
}

const inputCls =
  "w-full rounded-xl border border-gray-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white";

export default function RecetaForm() {
  const { idPaciente } = useParams();
  const pid = Number(idPaciente);
  const navigate = useNavigate();

  const [paciente, setPaciente] = useState<PacienteOut | null>(null);
  const [diagnosticos, setDiagnosticos] = useState<DiagnosticoOut[]>([]);
  const [catalogo, setCatalogo] = useState<MedicamentoOut[]>([]);
  const [idDiagnostico, setIdDiagnostico] = useState<number | "">("");
  const [items, setItems] = useState<ItemLocal[]>([]);
  const [recetaCreada, setRecetaCreada] = useState<RecetaOut | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [validacion, setValidacion] = useState<ValidacionOut | null>(null);
  const [validando, setValidando] = useState(false);
  const [emitiendo, setEmitiendo] = useState(false);

  // Sub-formulario para agregar un medicamento
  const [selMed, setSelMed] = useState<number | "">("");
  const [dosis, setDosis] = useState("");
  const [frecuencia, setFrecuencia] = useState("");
  const [duracion, setDuracion] = useState("");
  const [via, setVia] = useState("");

  useEffect(() => {
    Promise.all([
      pacientesApi.obtener(pid),
      pacientesApi.obtenerDiagnosticos(pid),
      medicamentosApi.listar(undefined, true),
    ])
      .then(([p, d, c]) => {
        setPaciente(p);
        setDiagnosticos(d);
        setCatalogo(c);
      })
      .catch(() => setError("No se pudo cargar la información del paciente."));
  }, [pid]);

  const agregarItem = () => {
    if (!selMed || !dosis.trim() || !frecuencia.trim() || !duracion.trim()) {
      setError("Selecciona un medicamento y completa dosis, frecuencia y duración.");
      return;
    }
    setError(null);
    const med = catalogo.find((m) => m.id_medicamento === Number(selMed));
    if (!med) return;
    setItems((prev) => [
      ...prev,
      {
        id_medicamento: med.id_medicamento,
        nombre: med.nombre_comercial ? `${med.nombre_generico} (${med.nombre_comercial})` : med.nombre_generico,
        dosis: dosis.trim(),
        frecuencia: frecuencia.trim(),
        duracion: duracion.trim(),
        via_administracion: via || med.via_administracion || undefined,
      },
    ]);
    setSelMed("");
    setDosis("");
    setFrecuencia("");
    setDuracion("");
    setVia("");
  };

  const quitarItem = (idx: number) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const crearReceta = async () => {
    if (items.length === 0) {
      setError("Agrega al menos un medicamento.");
      return;
    }
    setError(null);
    setGuardando(true);
    try {
      const receta = await recetasApi.crear({
        id_paciente: pid,
        id_diagnostico: idDiagnostico === "" ? undefined : Number(idDiagnostico),
        medicamentos: items.map((it, i) => ({
          id_medicamento: it.id_medicamento,
          dosis: it.dosis,
          frecuencia: it.frecuencia,
          duracion: it.duracion,
          via_administracion: it.via_administracion,
          orden: i + 1,
        })),
      });
      setRecetaCreada(receta);
    } catch (err: any) {
      setError(err.response?.data?.detail || "No se pudo crear la receta.");
    } finally {
      setGuardando(false);
    }
  };

  const validarIA = async () => {
    if (!recetaCreada) return;
    setError(null);
    setValidando(true);
    setValidacion(null);
    try {
      const v = await validacionesApi.validar(recetaCreada.id_receta);
      setValidacion(v);
    } catch (err: any) {
      const code = err.response?.status;
      if (code === 503) setError("El servicio de IA (Ollama) no está disponible en este momento.");
      else if (code === 504) setError("La IA tardó demasiado en responder. Vuelve a intentarlo.");
      else if (code === 502) setError("La IA devolvió una respuesta no válida. Vuelve a intentarlo.");
      else setError(err.response?.data?.detail || "No se pudo ejecutar la validación con IA.");
    } finally {
      setValidando(false);
    }
  };

  const emitirReceta = async () => {
    if (!recetaCreada) return;
    setError(null);
    setEmitiendo(true);
    try {
      const r = await recetasApi.emitir(recetaCreada.id_receta);
      setRecetaCreada(r);
    } catch (err: any) {
      const code = err.response?.status;
      if (code === 503) setError("La red blockchain no está disponible. Intenta de nuevo.");
      else setError(err.response?.data?.detail || "No se pudo emitir la receta.");
    } finally {
      setEmitiendo(false);
    }
  };

  const anularReceta = async () => {
    if (!recetaCreada || !window.confirm("¿Anular esta receta? No podrá dispensarse.")) return;
    setError(null);
    try {
      const r = await recetasApi.anular(recetaCreada.id_receta);
      setRecetaCreada(r);
    } catch (err: any) {
      setError(err.response?.data?.detail || "No se pudo anular la receta.");
    }
  };

  if (!paciente) {
    return <div className="py-10 text-center text-gray-500">Cargando…</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Nueva receta</h3>
        <button onClick={() => navigate(`/medico/pacientes/${pid}`)} className="text-sm text-gray-500 hover:text-gray-700">
          ← Volver al expediente
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600 dark:bg-red-950/20 dark:text-red-400">
          ⚠️ {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Columna 1: Expediente */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h4 className="mb-3 font-semibold text-gray-900 dark:text-white">Expediente</h4>
          <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
            {paciente.nombre} {paciente.apellido}
          </p>
          <p className="text-xs text-gray-500">CI {paciente.ci}</p>
          <dl className="mt-3 space-y-1 text-sm text-gray-600 dark:text-gray-400">
            <div>Función renal: {paciente.funcion_renal || "—"}</div>
            <div>Función hepática: {paciente.funcion_hepatica || "—"}</div>
            <div>Peso: {paciente.peso_kg ?? "—"} kg</div>
          </dl>
          {paciente.alergias && (
            <div className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/20 dark:text-amber-300">
              <strong>Alergias:</strong> {paciente.alergias}
            </div>
          )}
        </div>

        {/* Columna 2: Receta en construcción */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h4 className="mb-3 font-semibold text-gray-900 dark:text-white">Receta en construcción</h4>
          <label className="mb-1.5 block text-xs uppercase text-gray-400">Diagnóstico</label>
          <select
            value={idDiagnostico}
            onChange={(e) => setIdDiagnostico(e.target.value === "" ? "" : Number(e.target.value))}
            disabled={!!recetaCreada}
            className={inputCls + " mb-4"}
          >
            <option value="">Sin diagnóstico</option>
            {diagnosticos.map((d) => (
              <option key={d.id_diagnostico} value={d.id_diagnostico}>
                {d.codigo_cie10 ? `[${d.codigo_cie10}] ` : ""}
                {d.descripcion} ({d.tipo})
              </option>
            ))}
          </select>

          {items.length === 0 ? (
            <p className="text-sm text-gray-400">Aún no has agregado medicamentos.</p>
          ) : (
            <ul className="space-y-2">
              {items.map((it, idx) => (
                <li key={idx} className="rounded-xl border border-gray-100 p-3 text-sm dark:border-gray-800">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-800 dark:text-gray-200">{it.nombre}</p>
                      <p className="text-xs text-gray-500">
                        {it.dosis} · {it.frecuencia} · {it.duracion}
                        {it.via_administracion ? ` · ${it.via_administracion}` : ""}
                      </p>
                    </div>
                    {!recetaCreada && (
                      <button onClick={() => quitarItem(idx)} className="text-xs text-red-500 hover:text-red-700">
                        Quitar
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Columna 3: Controles */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h4 className="mb-3 font-semibold text-gray-900 dark:text-white">Agregar medicamento</h4>
          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-xs uppercase text-gray-400">Medicamento</label>
              <select value={selMed} onChange={(e) => setSelMed(e.target.value === "" ? "" : Number(e.target.value))} className={inputCls} disabled={!!recetaCreada}>
                <option value="">Selecciona del catálogo…</option>
                {catalogo.map((m) => (
                  <option key={m.id_medicamento} value={m.id_medicamento}>
                    {m.nombre_generico}
                    {m.nombre_comercial ? ` (${m.nombre_comercial})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Dosis (500mg)" value={dosis} onChange={(e) => setDosis(e.target.value)} className={inputCls} disabled={!!recetaCreada} />
              <input placeholder="Frecuencia (c/8h)" value={frecuencia} onChange={(e) => setFrecuencia(e.target.value)} className={inputCls} disabled={!!recetaCreada} />
              <input placeholder="Duración (7 días)" value={duracion} onChange={(e) => setDuracion(e.target.value)} className={inputCls} disabled={!!recetaCreada} />
              <input placeholder="Vía (Oral)" value={via} onChange={(e) => setVia(e.target.value)} className={inputCls} disabled={!!recetaCreada} />
            </div>
            <button
              onClick={agregarItem}
              disabled={!!recetaCreada}
              className="w-full rounded-xl bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900 disabled:opacity-50 dark:bg-gray-700"
            >
              ➕ Agregar a la receta
            </button>
          </div>
        </div>
      </div>

      {/* Barra de acciones */}
      <div className="flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        {!recetaCreada ? (
          <button
            onClick={crearReceta}
            disabled={guardando}
            className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {guardando ? "Creando…" : "Crear receta (borrador)"}
          </button>
        ) : (
          <>
            <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700 dark:bg-green-950/30 dark:text-green-400">
              ✅ Receta #{recetaCreada.id_receta} (borrador)
            </span>
            <button
              onClick={validarIA}
              disabled={validando}
              className="rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
            >
              {validando ? "🧠 Validando con IA…" : validacion ? "🧠 Re-validar con IA" : "🧠 Validar con IA"}
            </button>
            <button
              onClick={() => recetasApi.abrirPdf(recetaCreada.id_receta)}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
            >
              📄 Descargar PDF
            </button>
          </>
        )}
      </div>

      {/* Audio + resultado de validación (disponibles una vez creada la receta) */}
      {recetaCreada && <AudioRecorder idReceta={recetaCreada.id_receta} />}

      {validando && (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          ⏳ Ejecutando la validación clínica con IA… La primera vez puede tardar más mientras el modelo se carga en memoria.
        </div>
      )}
      {validacion && <ValidacionResultado validacion={validacion} />}

      {/* Emisión / Anulación (Sprint 3) */}
      {recetaCreada && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          {recetaCreada.estado === "borrador" && (
            <>
              <span className="text-sm text-gray-500">
                {!validacion
                  ? "Valida la receta con IA antes de emitirla."
                  : (validacion.nivel_riesgo ?? 0) >= 3
                  ? "⛔ Nivel 3: corrige el medicamento y vuelve a validar para poder emitir."
                  : "Lista para emitir: se anclará en blockchain con QR y hash."}
              </span>
              <button
                onClick={emitirReceta}
                disabled={emitiendo || !validacion || (validacion.nivel_riesgo ?? 0) >= 3}
                className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {emitiendo ? "Emitiendo…" : "✅ Aprobar y Emitir"}
              </button>
            </>
          )}

          {recetaCreada.estado === "validada" && (
            <>
              <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700 dark:bg-green-950/30 dark:text-green-400">
                🔗 Emitida y registrada en blockchain
              </span>
              <button
                onClick={anularReceta}
                className="rounded-xl border border-red-300 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/20"
              >
                Anular receta
              </button>
            </>
          )}

          {recetaCreada.estado === "anulada" && (
            <span className="rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700 dark:bg-red-950/30 dark:text-red-400">
              🚫 Receta anulada
            </span>
          )}
        </div>
      )}
    </div>
  );
}
