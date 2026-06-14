import React, { useState, useEffect } from "react";
import { usuariosApi, UsuarioOut, UsuarioCreate, UsuarioUpdate, RolOut } from "../../api/usuariosApi";

interface UsuarioFormProps {
  usuario: UsuarioOut | null; // Si viene un usuario, es edición. Si es null, es creación.
  onClose: () => void;
  onSuccess: () => void;
}

const UsuarioForm: React.FC<UsuarioFormProps> = ({ usuario, onClose, onSuccess }) => {
  const isEditing = !!usuario;

  // Estados del Formulario
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [idRol, setIdRol] = useState<number>(0); // Inicializa en 0 hasta cargar los datos de la base de datos
  
  // 💡 Estado para almacenar los roles cargados dinámicamente desde Postgres
  const [roles, setRoles] = useState<RolOut[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 1. Cargar los roles reales de la Base de Datos al abrir el modal (A-19)
  useEffect(() => {
    const cargarRolesInstitucionales = async () => {
      try {
        const rolesBD = await usuariosApi.getRoles();
        setRoles(rolesBD);
        
        // Si no estamos editando, preselecciona el primer rol que retorne la lista
        if (!isEditing && rolesBD.length > 0) {
          setIdRol(rolesBD[0].id);
        }
      } catch (error) {
        console.error("Error al mapear roles desde Postgres:", error);
        setErrorMsg("No se pudieron cargar los roles institucionales del servidor.");
      }
    };

    cargarRolesInstitucionales();
  }, [isEditing]);

  // 2. Cargar datos si estamos en modo Edición
  useEffect(() => {
    if (usuario) {
      setNombre(usuario.nombre);
      setApellido(usuario.apellido);
      setCorreo(usuario.correo);
      setIdRol(usuario.id_rol);
    }
  }, [usuario]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validaciones básicas del lado del cliente
    if (!nombre.trim() || !apellido.trim() || !correo.trim()) {
      setErrorMsg("Por favor, complete todos los campos obligatorios (*).");
      return;
    }

    if (!isEditing && !password.trim()) {
      setErrorMsg("La contraseña es obligatoria para nuevos registros.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditing) {
        // A-16: Estructura de actualización (Pydantic: UsuarioUpdate)
        const updateData: UsuarioUpdate = {
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          id_rol: idRol,
        };
        await usuariosApi.update(usuario.id, updateData);
      } else {
        // A-15: Estructura de creación (Pydantic: UsuarioCreate)
        const createData: UsuarioCreate = {
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          correo: correo.trim().toLowerCase(),
          password: password,
          id_rol: idRol,
          // El número de licencia ya no se envía, ¡el Backend lo genera solo!
        };
        await usuariosApi.create(createData);
      }
      
      onSuccess(); // Notifica al componente padre para refrescar la tabla y cerrar el modal
    } catch (error: any) {
      console.error("Error en la operación de usuarios:", error);
      // Capturar respuesta de error 400 (Usuario Duplicado u otros del Back)
      if (error.response && error.response.status === 400) {
        setErrorMsg(error.response.data?.detail || "Error en los datos enviados. Verifique si el correo ya existe.");
      } else {
        setErrorMsg("Ocurrió un error inesperado en el servidor clínico.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-999 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900 border border-gray-100 dark:border-gray-800 animate-fade-in">
        
        {/* Encabezado del Modal */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800 mb-4">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEditing ? "📝 Editar Credenciales Clínicas" : "👤 Registrar Nuevo Personal"}
          </h4>
          <button 
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Alerta de Error */}
        {errorMsg && (
          <div className="mb-4 rounded-xl bg-red-50 p-3.5 text-sm text-red-600 dark:bg-red-950/20 dark:text-red-400 font-medium">
            ⚠️ {errorMsg}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Nombre *
              </label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
                placeholder="Ej. Juan"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Apellido *
              </label>
              <input
                type="text"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
                placeholder="Ej. Pérez"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Correo Electrónico *
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              disabled={isEditing} // El correo no se debería poder editar por integridad de la DB
              className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800"
              placeholder="medico@pharmagnostic.com"
              required
            />
          </div>

          {!isEditing && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Contraseña Inicial *
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white"
                placeholder="••••••••"
                required={!isEditing}
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Rol Institucional (A-19)
            </label>
            <select
              value={idRol}
              onChange={(e) => setIdRol(Number(e.target.value))}
              className="w-full rounded-xl border border-gray-300 bg-white dark:bg-gray-900 px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white cursor-pointer"
            >
              {/* 💡 MAPEO DINÁMICO: Itera sobre los roles reales que configuraste en tu pgAdmin */}
              {roles.map((rol) => (
                <option key={rol.id} value={rol.id}>
                  {rol.nombre.charAt(0).toUpperCase() + rol.nombre.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Botones de Acción */}
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-800 mt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "Procesando..." : isEditing ? "Guardar Cambios" : "Registrar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UsuarioForm;