import React, { useEffect, useState } from "react";
import { usuariosApi, UsuarioOut } from "../../api/usuariosApi";
import UsuarioForm from "./UsuarioForm";

const Usuarios: React.FC = () => {
  const [usuarios, setUsuarios] = useState<UsuarioOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<UsuarioOut | null>(null);

  // Cargar lista de usuarios al montar el componente
  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const data = await usuariosApi.getAll();
      setUsuarios(data);
    } catch (error) {
      console.error("Error al obtener el listado clínico:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  // A-17: Cambiar estado Activo/Inactivo localmente y en DB
  const handleToggleEstado = async (id: number, nombre: string) => {
    const confirmar = window.confirm(`¿Está seguro de cambiar el estado de acceso para ${nombre}?`);
    if (!confirmar) return;

    try {
      await usuariosApi.toggleEstado(id);
      // Actualización reactiva local sin recargar toda la lista
      setUsuarios((prev) =>
        prev.map((user) => (user.id === id ? { ...user, activo: !user.activo } : user))
      );
    } catch (error) {
      console.error("Error al cambiar estado del usuario:", error);
    }
  };

  const abrirCrear = () => {
    setUsuarioSeleccionado(null);
    setIsModalOpen(true);
  };

  const abrirEditar = (usuario: UsuarioOut) => {
    setUsuarioSeleccionado(usuario);
    setIsModalOpen(true);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Gestión de Personal Clínico
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Administración de cuentas de acceso, licencias institucionales y asignación de roles.
          </p>
        </div>
        <button
          onClick={abrirCrear}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors cursor-pointer"
        >
          ➕ Registrar Nuevo Usuario
        </button>
      </div>

      {loading ? (
        <div className="py-10 text-center text-gray-500">Cargando registros hospitalarios...</div>
      ) : (
        <div className="max-w-full overflow-x-auto">
          <table className="w-full table-auto text-left text-sm text-gray-500 dark:text-gray-400">
            <thead className="bg-gray-50 dark:bg-gray-800 text-xs font-semibold uppercase text-gray-700 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700">
              <tr>
                <th className="px-5 py-3">Personal</th>
                <th className="px-5 py-3">Correo Electrónico</th>
                <th className="px-5 py-3">Rol Asignado</th>
                <th className="px-5 py-3">N° Licencia</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {usuarios.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                  <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">
                    {item.nombre} {item.apellido}
                  </td>
                  <td className="px-5 py-4">{item.correo}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                      {item.rol.nombre || `Rol #${item.id_rol}`}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs">{item.numero_licencia || "N/A"}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.activo
                          ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400"
                          : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${item.activo ? "bg-green-600" : "bg-red-600"}`} />
                      {item.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right space-x-2">
                    <button
                      onClick={() => abrirEditar(item)}
                      className="text-brand-600 hover:text-brand-700 font-medium text-xs cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleToggleEstado(item.id, item.nombre)}
                      className={`font-medium text-xs cursor-pointer ${
                        item.activo ? "text-red-600 hover:text-red-700" : "text-green-600 hover:text-green-700"
                      }`}
                    >
                      {item.activo ? "Deshabilitar" : "Habilitar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {usuarios.length === 0 && (
            <div className="text-center py-8 text-gray-400">No hay personal registrado en el sistema.</div>
          )}
        </div>
      )}

      {/* Modal para Crear/Editar */}
      {isModalOpen && (
        <UsuarioForm
          usuario={usuarioSeleccionado}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            setIsModalOpen(false);
            cargarUsuarios(); // Recarga la tabla de inmediato
          }}
        />
      )}
    </div>
  );
};

export default Usuarios;