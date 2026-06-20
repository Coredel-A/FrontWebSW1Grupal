import api from "./authApi";

export interface PacienteOut {
  id_paciente: number;
  nombre: string;
  apellido: string;
  ci: string;
  fecha_nacimiento: string;
  sexo?: string;
  telefono?: string;
  correo?: string;
  funcion_renal?: string;
  funcion_hepatica?: string;
  peso_kg?: number;
  alergias?: string;
  observaciones?: string;
  activo: boolean;
  fecha_registro?: string;
}

export interface PacienteCreate {
  nombre: string;
  apellido: string;
  ci: string;
  fecha_nacimiento: string;
  sexo?: string;
  telefono?: string;
  correo?: string;
  funcion_renal?: string;
  funcion_hepatica?: string;
  peso_kg?: number;
  alergias?: string;
  observaciones?: string;
}

// En edición el CI no se incluye (es inmutable).
export type PacienteUpdate = Partial<Omit<PacienteCreate, "ci">> & { activo?: boolean };

export interface HistorialClinicoOut {
  id_historial: number;
  id_paciente: number;
  id_usuario: number;
  descripcion: string;
  tipo_evento?: string;
  fecha_registro?: string;
}

export interface HistorialClinicoCreate {
  descripcion: string;
  tipo_evento?: string;
}

export interface DiagnosticoOut {
  id_diagnostico: number;
  id_paciente: number;
  id_usuario: number;
  codigo_cie10?: string;
  descripcion: string;
  tipo?: string;
  observaciones?: string;
  fecha_registro?: string;
}

export const pacientesApi = {
  buscar: async (busqueda?: string): Promise<PacienteOut[]> => {
    const params = busqueda ? `?busqueda=${encodeURIComponent(busqueda)}` : "";
    const response = await api.get<PacienteOut[]>(`/pacientes/${params}`);
    return response.data;
  },

  obtener: async (id: number): Promise<PacienteOut> => {
    const response = await api.get<PacienteOut>(`/pacientes/${id}`);
    return response.data;
  },

  crear: async (data: PacienteCreate): Promise<PacienteOut> => {
    const response = await api.post<PacienteOut>("/pacientes/", data);
    return response.data;
  },

  actualizar: async (id: number, data: PacienteUpdate): Promise<PacienteOut> => {
    const response = await api.put<PacienteOut>(`/pacientes/${id}`, data);
    return response.data;
  },

  toggleEstado: async (id: number): Promise<PacienteOut> => {
    const response = await api.patch<PacienteOut>(`/pacientes/${id}/estado`);
    return response.data;
  },

  agregarHistorial: async (id: number, data: HistorialClinicoCreate): Promise<HistorialClinicoOut> => {
    const response = await api.post<HistorialClinicoOut>(`/pacientes/${id}/historial`, data);
    return response.data;
  },

  obtenerHistorial: async (id: number): Promise<HistorialClinicoOut[]> => {
    const response = await api.get<HistorialClinicoOut[]>(`/pacientes/${id}/historial`);
    return response.data;
  },

  obtenerDiagnosticos: async (id: number): Promise<DiagnosticoOut[]> => {
    const response = await api.get<DiagnosticoOut[]>(`/pacientes/${id}/diagnosticos`);
    return response.data;
  },
};
