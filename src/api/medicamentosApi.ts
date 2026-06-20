import api from "./authApi";

export interface MedicamentoOut {
  id_medicamento: number;
  nombre_generico: string;
  nombre_comercial?: string;
  grupo_farmacologico?: string;
  presentacion?: string;
  concentracion?: string;
  via_administracion?: string;
  descripcion?: string;
  activo: boolean;
  fecha_registro?: string;
}

export interface MedicamentoCreate {
  nombre_generico: string;
  nombre_comercial?: string;
  grupo_farmacologico?: string;
  presentacion?: string;
  concentracion?: string;
  via_administracion?: string;
  descripcion?: string;
}

export type MedicamentoUpdate = Partial<MedicamentoCreate> & { activo?: boolean };

export const medicamentosApi = {
  listar: async (busqueda?: string, soloActivos = false): Promise<MedicamentoOut[]> => {
    const params = new URLSearchParams();
    if (busqueda) params.set("busqueda", busqueda);
    if (soloActivos) params.set("solo_activos", "true");
    const qs = params.toString() ? `?${params.toString()}` : "";
    const response = await api.get<MedicamentoOut[]>(`/medicamentos/${qs}`);
    return response.data;
  },

  crear: async (data: MedicamentoCreate): Promise<MedicamentoOut> => {
    const response = await api.post<MedicamentoOut>("/medicamentos/", data);
    return response.data;
  },

  actualizar: async (id: number, data: MedicamentoUpdate): Promise<MedicamentoOut> => {
    const response = await api.put<MedicamentoOut>(`/medicamentos/${id}`, data);
    return response.data;
  },

  toggleEstado: async (id: number): Promise<MedicamentoOut> => {
    const response = await api.patch<MedicamentoOut>(`/medicamentos/${id}/estado`);
    return response.data;
  },
};
