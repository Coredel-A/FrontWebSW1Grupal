import api from "./authApi";
import { RecetaOut } from "./recetasApi";

export interface RecetaActivaOut {
  vinculado: boolean;
  mensaje: string;
  receta?: RecetaOut;
}

export const portalApi = {
  recetaActiva: async (): Promise<RecetaActivaOut> => {
    const response = await api.get<RecetaActivaOut>("/paciente/receta-activa");
    return response.data;
  },

  chatbot: async (pregunta: string): Promise<string> => {
    const response = await api.post<{ respuesta: string }>("/paciente/chatbot", { pregunta });
    return response.data.respuesta;
  },
};
