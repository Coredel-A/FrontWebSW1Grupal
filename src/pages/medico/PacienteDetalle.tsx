import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  pacientesApi,
  PacienteOut,
  HistorialClinicoOut,
  DiagnosticoOut,
} from "../../api/pacientesApi";
import HistorialForm from "./HistorialForm";
import DiagnosticoForm from "./DiagnosticoForm";

function calcularEdad(fechaIso?: string): string {
  if (!fechaIso) return "—";
  const n = new Date(fechaIso);
  const hoy = new Date();
  let edad = hoy.getFullYear() - n.getFullYear();
  const m = hoy.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < n.getDate())) edad--;
  return `${edad} años`;
}

const Dato = ({ label, value }: { label: string; value?: string | number | null }) => (
  <div>
    <dt className="text-xs uppercase text-gray-400">{label}</dt>
    <dd className="text-sm text-gray-800 dark:text-gray-200">{value || value === 0 ? value : "—"}</dd>
  </div>
);

export default function PacienteDetalle() {
  const { id } = useParams();
  const pid = Number(id);
  const navigate = useNavigate();

  const [paciente, setPaciente] = useState<PacienteOut | null>(null);
  const [historial, setHistorial] = useState<HistorialClinicoOut[]>([]);
  const [diagnosticos, setDiagnosticos] = useState<DiagnosticoOut[]>([]);
  const [showHistorial, setShowHistorial] = useState(false);
  const [showDiagnostico, setShowDiagnostico] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [p, h, d] = await Promise.all([
        pacientesApi.obtener(pid),
        pacientesApi.obtenerHistorial(pid),
        pacientesApi.obtenerDiagnosticos(pid),
      ]);
      setPaciente(p);
      setHistorial(h);
      setDiagnosticos(d);
    } catch (e) {
      console.error(e);
    }
  }, [pid]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  if (!paciente) {
    return <div className="py-10 text-center text-gray-500">Cargando expediente…</div>;
  }

  return (
    <div className="space-y-6">
      {/* Resumen */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {paciente.nombre} {paciente.apellido}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              CI {paciente.ci} · {calcularEdad(paciente.fecha_nacimiento)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/medico/pacientes/${pid}/editar`} className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">
              Editar
            </Link>
            <button onClick={() => navigate(`/medico/recetas/nueva/${pid}`)} className="rounded-xl bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700">
              Nueva receta
            </button>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Dato label="Sexo" value={paciente.sexo} />
          <Dato label="Peso (kg)" value={paciente.peso_kg ?? "—"} />
          <Dato label="Función renal" value={paciente.funcion_renal} />
          <Dato label="Función hepática" value={paciente.funcion_hepatica} />
          <Dato label="Teléfono" value={paciente.telefono} />
          <Dato label="Correo" value={paciente.correo} />
          <Dato label="Estado" value={paciente.activo ? "Activo" : "Inactivo"} />
        </dl>
        {paciente.alergias && (
          <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/20 dark:text-amber-300">
            <strong>Alergias:</strong> {paciente.alergias}
          </div>
        )}
        {paciente.observaciones && (
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            <strong>Antecedentes:</strong> {paciente.observaciones}
          </p>
        )}
      </div>

      {/* Diagnósticos */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="font-semibold text-gray-900 dark:text-white">Diagnósticos</h4>
          <button onClick={() => setShowDiagnostico(true)} className="text-sm font-medium text-brand-600 hover:text-brand-700">
            ➕ Agregar
          </button>
        </div>
        {diagnosticos.length === 0 ? (
          <p className="text-sm text-gray-400">Sin diagnósticos registrados.</p>
        ) : (
          <ul className="space-y-2">
            {diagnosticos.map((d) => (
              <li key={d.id_diagnostico} className="rounded-xl border border-gray-100 p-3 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {d.codigo_cie10 ? `[${d.codigo_cie10}] ` : ""}
                    {d.descripcion}
                  </span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                    {d.tipo || "—"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Historial clínico */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="font-semibold text-gray-900 dark:text-white">Historial clínico</h4>
          <button onClick={() => setShowHistorial(true)} className="text-sm font-medium text-brand-600 hover:text-brand-700">
            ➕ Agregar evento
          </button>
        </div>
        {historial.length === 0 ? (
          <p className="text-sm text-gray-400">Sin eventos registrados.</p>
        ) : (
          <ol className="relative space-y-4 border-l border-gray-200 pl-5 dark:border-gray-700">
            {historial.map((h) => (
              <li key={h.id_historial}>
                <span className="absolute -left-1.5 mt-1 h-3 w-3 rounded-full bg-brand-500" />
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                    {h.tipo_evento || "evento"}
                  </span>
                  <span className="text-xs text-gray-400">
                    {h.fecha_registro ? new Date(h.fecha_registro).toLocaleString() : ""}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{h.descripcion}</p>
              </li>
            ))}
          </ol>
        )}
      </div>

      {showHistorial && (
        <HistorialForm
          idPaciente={pid}
          onClose={() => setShowHistorial(false)}
          onSuccess={() => {
            setShowHistorial(false);
            cargar();
          }}
        />
      )}
      {showDiagnostico && (
        <DiagnosticoForm
          idPaciente={pid}
          onClose={() => setShowDiagnostico(false)}
          onSuccess={() => {
            setShowDiagnostico(false);
            cargar();
          }}
        />
      )}
    </div>
  );
}
