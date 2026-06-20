import api from "./authApi";
import { RecetaOut } from "./recetasApi";

export interface VerificacionOut {
  estado_verificacion: string; // valida, anulada, dispensada, integridad_fallida, borrador, no_encontrada
  puede_dispensar: boolean;
  mensaje: string;
  hash_receta?: string;
  receta?: RecetaOut;
}

export interface DispensacionOut {
  id_dispensacion: number;
  id_receta: number;
  id_usuario: number;
  estado: string;
  observaciones?: string;
  fecha_dispensacion?: string;
}

export const farmaciaApi = {
  verificar: async (idReceta: number): Promise<VerificacionOut> => {
    const response = await api.get<VerificacionOut>(`/farmacia/verificar/${idReceta}`);
    return response.data;
  },

  dispensar: async (idReceta: number): Promise<DispensacionOut> => {
    const response = await api.post<DispensacionOut>("/farmacia/dispensar", { id_receta: idReceta });
    return response.data;
  },

  rechazar: async (idReceta: number, motivo: string): Promise<DispensacionOut> => {
    const response = await api.post<DispensacionOut>("/farmacia/rechazar", { id_receta: idReceta, motivo });
    return response.data;
  },
};
