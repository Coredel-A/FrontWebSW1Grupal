import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { pacientesApi, PacienteOut } from "../../api/pacientesApi";

export default function Pacientes() {
  const [pacientes, setPacientes] = useState<PacienteOut[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const cargar = async (q?: string) => {
    try {
      setLoading(true);
      setPacientes(await pacientesApi.buscar(q));
    } catch (e) {
      console.error("Error al buscar pacientes:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const onBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    cargar(busqueda.trim() || undefined);
  };

  const toggleEstado = async (p: PacienteOut) => {
    if (!window.confirm(`¿Cambiar el estado de ${p.nombre} ${p.apellido}?`)) return;
    try {
      await pacientesApi.toggleEstado(p.id_paciente);
      setPacientes((prev) =>
        prev.map((x) => (x.id_paciente === p.id_paciente ? { ...x, activo: !x.activo } : x))
      );
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Pacientes</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Busca por CI, nombre o apellido. Selecciona un paciente para ver su expediente.
          </p>
        </div>
        <Link
          to="/medico/pacientes/nuevo"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
        >
          ➕ Registrar paciente
        </Link>
      </div>

      <form onSubmit={onBuscar} className="mb-5 flex gap-2">
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="CI, nombre o apellido…"
          className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
        />
        <button type="submit" className="rounded-xl bg-gray-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-900 dark:bg-gray-700">
          Buscar
        </button>
      </form>

      {loading ? (
        <div className="py-10 text-center text-gray-500">Cargando pacientes…</div>
      ) : (
        <div className="max-w-full overflow-x-auto">
          <table className="w-full table-auto text-left text-sm text-gray-500 dark:text-gray-400">
            <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
              <tr>
                <th className="px-5 py-3">Paciente</th>
                <th className="px-5 py-3">CI</th>
                <th className="px-5 py-3">Sexo</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {pacientes.map((p) => (
                <tr key={p.id_paciente} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                  <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">
                    {p.nombre} {p.apellido}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs">{p.ci}</td>
                  <td className="px-5 py-4">{p.sexo || "—"}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        p.activo
                          ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400"
                          : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${p.activo ? "bg-green-600" : "bg-red-600"}`} />
                      {p.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="space-x-3 px-5 py-4 text-right">
                    <button
                      onClick={() => navigate(`/medico/pacientes/${p.id_paciente}`)}
                      className="text-xs font-medium text-brand-600 hover:text-brand-700"
                    >
                      Expediente
                    </button>
                    <button
                      onClick={() => navigate(`/medico/pacientes/${p.id_paciente}/editar`)}
                      className="text-xs font-medium text-gray-600 hover:text-gray-800 dark:text-gray-400"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => navigate(`/medico/recetas/nueva/${p.id_paciente}`)}
                      className="text-xs font-medium text-teal-600 hover:text-teal-700"
                    >
                      Nueva receta
                    </button>
                    <button
                      onClick={() => toggleEstado(p)}
                      className={`text-xs font-medium ${
                        p.activo ? "text-red-600 hover:text-red-700" : "text-green-600 hover:text-green-700"
                      }`}
                    >
                      {p.activo ? "Deshabilitar" : "Habilitar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pacientes.length === 0 && (
            <div className="py-8 text-center text-gray-400">No se encontraron pacientes.</div>
          )}
        </div>
      )}
    </div>
  );
}
