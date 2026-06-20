import api from "./authApi";

export interface AlertaOut {
  id_alerta: number;
  tipo_alerta: string;
  nivel?: number;
  descripcion: string;
  recomendacion?: string;
}

export interface ValidacionOut {
  id_validacion: number;
  id_receta: number;
  id_audio?: number;
  nivel_riesgo?: number;
  justificacion?: string;
  coherencia_audio?: number;
  modelo_usado?: string;
  tiempo_respuesta_ms?: number;
  fecha_validacion?: string;
  alertas: AlertaOut[];
}

export interface IAHealth {
  ollama: boolean;
  chroma: boolean;
}

export const validacionesApi = {
  validar: async (idReceta: number): Promise<ValidacionOut> => {
    const response = await api.post<ValidacionOut>(`/recetas/${idReceta}/validar`);
    return response.data;
  },

  historial: async (idReceta: number): Promise<ValidacionOut[]> => {
    const response = await api.get<ValidacionOut[]>(`/recetas/${idReceta}/validaciones`);
    return response.data;
  },

  health: async (): Promise<IAHealth> => {
    const response = await api.get<IAHealth>("/ia/health");
    return response.data;
  },
};
