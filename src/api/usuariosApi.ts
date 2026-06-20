import api from "./authApi";

export interface RolOut {
  id_rol: number;
  nombre: string;
  descripcion?: string;
}

export interface UsuarioOut {
  id_usuario: number;
  nombre: string;
  apellido: string;
  correo: string;
  numero_licencia?: string;
  id_paciente_vinculado?: number | null;
  requiere_cambio_password: boolean;
  activo: boolean;
  rol: RolOut;
}

export interface UsuarioCreate {
  nombre: string;
  apellido: string;
  correo: string;
  password: string;
  id_rol: number;
  numero_licencia?: string;  // obligatorio si rol médico/farmacéutico
  ci_paciente?: string;      // obligatorio si rol paciente
}

export interface UsuarioUpdate {
  nombre?: string;
  apellido?: string;
  numero_licencia?: string;
  activo?: boolean;
}

export const usuariosApi = {
  getRoles: async (): Promise<RolOut[]> => {
    const response = await api.get<RolOut[]>("/usuarios/roles");
    return response.data;
  },

  getAll: async (skip = 0, limit = 100): Promise<UsuarioOut[]> => {
    const response = await api.get<UsuarioOut[]>(`/usuarios/?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  create: async (data: UsuarioCreate): Promise<UsuarioOut> => {
    const response = await api.post<UsuarioOut>("/usuarios/", data);
    return response.data;
  },

  update: async (id: number, data: UsuarioUpdate): Promise<UsuarioOut> => {
    const response = await api.put<UsuarioOut>(`/usuarios/${id}`, data);
    return response.data;
  },

  toggleEstado: async (id: number): Promise<UsuarioOut> => {
    const response = await api.patch<UsuarioOut>(`/usuarios/${id}/estado`);
    return response.data;
  },
};
