import api from "./authApi";
import { MedicamentoOut } from "./medicamentosApi";

export interface RecetaMedicamentoOut {
  id_receta_med: number;
  id_receta: number;
  id_medicamento: number;
  dosis: string;
  frecuencia: string;
  duracion: string;
  via_administracion?: string;
  indicaciones?: string;
  orden?: number;
  medicamento?: MedicamentoOut;
}

export interface RecetaMedicamentoCreate {
  id_medicamento: number;
  dosis: string;
  frecuencia: string;
  duracion: string;
  via_administracion?: string;
  indicaciones?: string;
  orden?: number;
}

export interface RecetaOut {
  id_receta: number;
  id_paciente: number;
  id_usuario: number;
  id_diagnostico?: number;
  estado: string;
  nivel_riesgo?: number;
  resumen_validacion?: string;
  observaciones?: string;
  fecha_emision?: string;
  fecha_creacion?: string;
  medicamentos: RecetaMedicamentoOut[];
}

export interface RecetaCreate {
  id_paciente: number;
  id_diagnostico?: number;
  observaciones?: string;
  medicamentos?: RecetaMedicamentoCreate[];
}

export const recetasApi = {
  crear: async (data: RecetaCreate): Promise<RecetaOut> => {
    const response = await api.post<RecetaOut>("/recetas/", data);
    return response.data;
  },

  listarPorPaciente: async (idPaciente: number): Promise<RecetaOut[]> => {
    const response = await api.get<RecetaOut[]>(`/recetas/?id_paciente=${idPaciente}`);
    return response.data;
  },

  obtener: async (id: number): Promise<RecetaOut> => {
    const response = await api.get<RecetaOut>(`/recetas/${id}`);
    return response.data;
  },

  agregarMedicamento: async (idReceta: number, data: RecetaMedicamentoCreate): Promise<RecetaOut> => {
    const response = await api.post<RecetaOut>(`/recetas/${idReceta}/medicamentos`, data);
    return response.data;
  },

  eliminarMedicamento: async (idReceta: number, idRecetaMed: number): Promise<RecetaOut> => {
    const response = await api.delete<RecetaOut>(`/recetas/${idReceta}/medicamentos/${idRecetaMed}`);
    return response.data;
  },

  emitir: async (id: number): Promise<RecetaOut> => {
    const response = await api.post<RecetaOut>(`/recetas/${id}/emitir`);
    return response.data;
  },

  anular: async (id: number): Promise<RecetaOut> => {
    const response = await api.patch<RecetaOut>(`/recetas/${id}/anular`);
    return response.data;
  },

  // Abre el PDF de la receta en una pestaña nueva (descarga autenticada vía blob)
  abrirPdf: async (id: number): Promise<void> => {
    const response = await api.get(`/recetas/${id}/pdf`, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
    window.open(url, "_blank");
    setTimeout(() => window.URL.revokeObjectURL(url), 60000);
  },
};
