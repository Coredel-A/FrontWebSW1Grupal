import api from "./authApi"; // Tu instancia de axios configurada

export interface RolOut {
  id: number;
  nombre: string;
}

export interface UsuarioOut {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  id_rol: number;
  rol: RolOut; // 💡 Cambiado de rol_nombre a coincidir con tu Pydantic anidado
  numero_licencia?: string;
  activo: boolean;
}

export interface UsuarioCreate {
  nombre: string;
  apellido: string;
  correo: string;
  password: string; // 💡 Cambiado de password_plano a password
  id_rol: number;
  numero_licencia?: string;
}

export interface UsuarioUpdate {
  nombre: string;
  apellido: string;
  numero_licencia?: string;
  id_rol?: number;
}

export const usuariosApi = {
  // Obtener los roles reales desde la BD
  getRoles: async (): Promise<RolOut[]> => {
  const response = await api.get<RolOut[]>("/usuarios/roles"); // O el endpoint que prefieras en tu back
  return response.data;
  },
  
    // A-18: Listar todos los usuarios con paginación
  getAll: async (skip = 0, limit = 100): Promise<UsuarioOut[]> => {
    const response = await api.get<UsuarioOut[]>(`/usuarios/?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  // A-15: Crear nuevo usuario (Solo Admin)
  create: async (data: UsuarioCreate): Promise<UsuarioOut> => {
    const response = await api.post<UsuarioOut>("/usuarios/", data);
    return response.data;
  },

  // A-16: Editar usuario existente
  update: async (id: number, data: UsuarioUpdate): Promise<UsuarioOut> => {
    const response = await api.put<UsuarioOut>(`/usuarios/${id}`, data);
    return response.data;
  },

  // A-17: Habilitar/Deshabilitar usuario (PATCH)
  toggleEstado: async (id: number): Promise<UsuarioOut> => {
    const response = await api.patch<UsuarioOut>(`/usuarios/${id}/estado`);
    return response.data;
  },
};