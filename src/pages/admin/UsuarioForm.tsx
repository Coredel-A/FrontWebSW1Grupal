import React, { useState, useEffect } from "react";
import { usuariosApi, UsuarioOut, UsuarioCreate, UsuarioUpdate, RolOut } from "../../api/usuariosApi";

interface UsuarioFormProps {
  usuario: UsuarioOut | null; // Si viene un usuario, es edición. Si es null, es creación.
  onClose: () => void;
  onSuccess: () => void;
}

const inputCls =
  "w-full rounded-xl border border-gray-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800";

const UsuarioForm: React.FC<UsuarioFormProps> = ({ usuario, onClose, onSuccess }) => {
  const isEditing = !!usuario;

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [idRol, setIdRol] = useState<number>(0);
  const [numeroLicencia, setNumeroLicencia] = useState("");
  const [ciPaciente, setCiPaciente] = useState("");

  const [roles, setRoles] = useState<RolOut[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Cargar roles reales de la BD al abrir el modal
  useEffect(() => {
    usuariosApi
      .getRoles()
      .then((rolesBD) => {
        setRoles(rolesBD);
        if (!isEditing && rolesBD.length > 0) setIdRol(rolesBD[0].id_rol);
      })
      .catch(() => setErrorMsg("No se pudieron cargar los roles institucionales."));
  }, [isEditing]);

  // Cargar datos en modo edición
  useEffect(() => {
    if (usuario) {
      setNombre(usuario.nombre);
      setApellido(usuario.apellido);
      setCorreo(usuario.correo);
      setIdRol(usuario.rol.id_rol);
      setNumeroLicencia(usuario.numero_licencia || "");
    }
  }, [usuario]);

  const rolSeleccionado = roles.find((r) => r.id_rol === idRol)?.nombre || "";
  const requiereLicencia = rolSeleccionado === "medico" || rolSeleccionado === "farmaceutico";
  const esPaciente = rolSeleccionado === "paciente";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nombre.trim() || !apellido.trim() || !correo.trim()) {
      setErrorMsg("Completa los campos obligatorios (*).");
      return;
    }
    if (!isEditing && !password.trim()) {
      setErrorMsg("La contraseña es obligatoria para nuevos registros.");
      return;
    }
    if (requiereLicencia && !numeroLicencia.trim()) {
      setErrorMsg("El número de licencia es obligatorio para médicos y farmacéuticos.");
      return;
    }
    if (!isEditing && esPaciente && !ciPaciente.trim()) {
      setErrorMsg("Debes indicar el CI del paciente a vincular.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing) {
        const updateData: UsuarioUpdate = {
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          numero_licencia: requiereLicencia ? numeroLicencia.trim() : undefined,
        };
        await usuariosApi.update(usuario!.id_usuario, updateData);
      } else {
        const createData: UsuarioCreate = {
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          correo: correo.trim().toLowerCase(),
          password,
          id_rol: idRol,
          numero_licencia: requiereLicencia ? numeroLicencia.trim() : undefined,
          ci_paciente: esPaciente ? ciPaciente.trim() : undefined,
        };
        await usuariosApi.create(createData);
      }
      onSuccess();
    } catch (error: any) {
      setErrorMsg(error.response?.data?.detail || "Ocurrió un error en el servidor.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEditing ? "Editar usuario" : "Registrar nuevo usuario"}
          </h4>
          <button type="button" onClick={onClose} className="text-xl text-gray-400 hover:text-gray-600">✕</button>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl bg-red-50 p-3.5 text-sm font-medium text-red-600 dark:bg-red-950/20 dark:text-red-400">
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre *</label>
              <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} className={inputCls} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Apellido *</label>
              <input type="text" value={apellido} onChange={(e) => setApellido(e.target.value)} className={inputCls} required />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Correo *</label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              disabled={isEditing}
              className={inputCls}
              placeholder="usuario@pharmagnostic.local"
              required
            />
          </div>

          {!isEditing && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Contraseña inicial *</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="Mínimo 8 caracteres" required />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Rol institucional</label>
            <select value={idRol} onChange={(e) => setIdRol(Number(e.target.value))} className={inputCls}>
              {roles.map((rol) => (
                <option key={rol.id_rol} value={rol.id_rol}>
                  {rol.nombre.charAt(0).toUpperCase() + rol.nombre.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {requiereLicencia && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">N° de licencia *</label>
              <input type="text" value={numeroLicencia} onChange={(e) => setNumeroLicencia(e.target.value)} className={inputCls} placeholder="Ej. MED-2026-001" />
            </div>
          )}

          {!isEditing && esPaciente && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">CI del paciente a vincular *</label>
              <input type="text" value={ciPaciente} onChange={(e) => setCiPaciente(e.target.value)} className={inputCls} placeholder="CI de un paciente ya registrado" />
            </div>
          )}

          <div className="mt-5 flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">
              Cancelar
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50">
              {isSubmitting ? "Procesando…" : isEditing ? "Guardar cambios" : "Registrar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UsuarioForm;
