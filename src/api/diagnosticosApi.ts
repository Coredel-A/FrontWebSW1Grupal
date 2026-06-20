import api from "./authApi";
import { DiagnosticoOut } from "./pacientesApi";

export type { DiagnosticoOut };

export interface DiagnosticoCreate {
  id_paciente: number;
  codigo_cie10?: string;
  descripcion: string;
  tipo?: string; // preliminar, confirmado, diferencial
  observaciones?: string;
}

export interface DiagnosticoUpdate {
  codigo_cie10?: string;
  descripcion?: string;
  tipo?: string;
  observaciones?: string;
}

export const diagnosticosApi = {
  crear: async (data: DiagnosticoCreate): Promise<DiagnosticoOut> => {
    const response = await api.post<DiagnosticoOut>("/diagnosticos/", data);
    return response.data;
  },

  obtener: async (id: number): Promise<DiagnosticoOut> => {
    const response = await api.get<DiagnosticoOut>(`/diagnosticos/${id}`);
    return response.data;
  },

  actualizar: async (id: number, data: DiagnosticoUpdate): Promise<DiagnosticoOut> => {
    const response = await api.put<DiagnosticoOut>(`/diagnosticos/${id}`, data);
    return response.data;
  },
};
