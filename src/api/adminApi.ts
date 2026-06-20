import api from "./authApi";

export interface AuditoriaOut {
  id_auditoria: number;
  id_usuario?: number;
  accion: string;
  tabla_afectada?: string;
  id_registro?: number;
  detalle?: string;
  ip_origen?: string;
  fecha_accion?: string;
}

export interface MetricasOut {
  total_recetas: number;
  recetas_emitidas: number;
  recetas_bloqueadas_riesgo: number;
  recetas_dispensadas: number;
  recetas_anuladas: number;
  total_validaciones_ia: number;
  tiempo_promedio_ia_ms?: number;
}

export interface AuditoriaFiltros {
  id_usuario?: number;
  accion?: string;
  tabla_afectada?: string;
}

export const adminApi = {
  auditoria: async (filtros: AuditoriaFiltros = {}): Promise<AuditoriaOut[]> => {
    const params = new URLSearchParams();
    if (filtros.id_usuario) params.set("id_usuario", String(filtros.id_usuario));
    if (filtros.accion) params.set("accion", filtros.accion);
    if (filtros.tabla_afectada) params.set("tabla_afectada", filtros.tabla_afectada);
    const qs = params.toString() ? `?${params.toString()}` : "";
    const response = await api.get<AuditoriaOut[]>(`/admin/auditoria${qs}`);
    return response.data;
  },

  metricas: async (): Promise<MetricasOut> => {
    const response = await api.get<MetricasOut>("/admin/metricas");
    return response.data;
  },
};
