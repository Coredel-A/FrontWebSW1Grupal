interface ProximoSprintProps {
  titulo?: string;
  detalle?: string;
}

// Placeholder para módulos que se implementan en sprints posteriores
// (Farmacia/Scanner y Portal del Paciente no forman parte del Sprint 1).
export default function ProximoSprint({ titulo, detalle }: ProximoSprintProps) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-3 text-4xl">🚧</div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        {titulo || "Módulo en construcción"}
      </h3>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        {detalle || "Esta funcionalidad estará disponible en un próximo sprint del proyecto."}
      </p>
    </div>
  );
}
