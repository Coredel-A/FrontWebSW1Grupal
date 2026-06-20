import api from "./authApi";

export interface AudioOut {
  id_audio: number;
  id_receta: number;
  id_usuario: number;
  formato?: string;
  duracion_segundos?: number;
  transcripcion?: string;
  estado_procesamiento: string; // pendiente, procesando, completado, error
  fecha_grabacion?: string;
}

export const audioApi = {
  subir: async (idReceta: number, blob: Blob, filename = "dictado.webm"): Promise<AudioOut> => {
    const form = new FormData();
    form.append("archivo", blob, filename);
    const response = await api.post<AudioOut>(`/audio/recetas/${idReceta}`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  estado: async (idAudio: number): Promise<AudioOut> => {
    const response = await api.get<AudioOut>(`/audio/${idAudio}`);
    return response.data;
  },
};
