import { create } from 'zustand';

export type EstadoPlanilla = 'activa' | 'en-espera' | 'cerrada';
export type TipoPlanilla = 'troncal' | 'hija';

export interface Planilla {
  id: string;
  codigo: string;
  nombre: string;
  tipo: TipoPlanilla;
  estado: EstadoPlanilla;
  troncalId?: string;
  distribuidor?: string;
  fechaCreacion: string;
}

export interface Paquete {
  codigo: string;
  cp: string;
  planillaId: string;
  palletId?: string;
  escaneado: boolean;
  fechaEscaneo?: string;
}

export interface Pallet {
  id: string;
  subGuia: string;
  planillaId: string;
  paquetesIds: string[];
  cerrado: boolean;
  fechaCreacion: string;
  fechaCierre?: string;
  usuarioCierre?: string;
}

interface AppStore {
  planillas: Planilla[];
  paquetes: Paquete[];
  pallets: Pallet[];
  
  addPlanilla: (planilla: Omit<Planilla, 'id' | 'codigo' | 'fechaCreacion'>) => void;
  deletePlanilla: (id: string) => void;
  updatePlanillaEstado: (id: string, estado: EstadoPlanilla) => void;
  
  addPaquete: (paquete: Omit<Paquete, 'id'>) => void;
  scanPaquete: (codigo: string, planillaId: string) => void;
  
  addPallet: (planillaId: string) => Pallet;
  closePallet: (id: string) => void;
}

let planillaCounter = 1;
let palletCounter = 1;

export const useAppStore = create<AppStore>((set, get) => ({
  planillas: [],
  paquetes: [],
  pallets: [],

  addPlanilla: (planilla) => {
    const codigo = `PLN-${String(planillaCounter++).padStart(4, '0')}`;
    const newPlanilla: Planilla = {
      ...planilla,
      id: Math.random().toString(36).substr(2, 9),
      codigo,
      fechaCreacion: new Date().toLocaleString('es-AR'),
    };
    set((state) => ({
      planillas: [...state.planillas, newPlanilla],
    }));
  },

  deletePlanilla: (id) => {
    set((state) => ({
      planillas: state.planillas.filter((p) => p.id !== id),
    }));
  },

  updatePlanillaEstado: (id, estado) => {
    set((state) => ({
      planillas: state.planillas.map((p) =>
        p.id === id ? { ...p, estado } : p
      ),
    }));
  },

  addPaquete: (paquete) => {
    set((state) => ({
      paquetes: [...state.paquetes, paquete as Paquete],
    }));
  },

  scanPaquete: (codigo, planillaId) => {
    set((state) => ({
      paquetes: state.paquetes.map((p) =>
        p.codigo === codigo
          ? {
              ...p,
              planillaId,
              escaneado: true,
              fechaEscaneo: new Date().toLocaleString('es-AR'),
            }
          : p
      ),
    }));
  },

  addPallet: (planillaId) => {
    const subGuia = `PLT-${String(palletCounter++).padStart(3, '0')}`;
    const newPallet: Pallet = {
      id: Math.random().toString(36).substr(2, 9),
      subGuia,
      planillaId,
      paquetesIds: [],
      cerrado: false,
      fechaCreacion: new Date().toLocaleString('es-AR'),
    };
    set((state) => ({
      pallets: [...state.pallets, newPallet],
    }));
    return newPallet;
  },

  closePallet: (id) => {
    set((state) => ({
      pallets: state.pallets.map((p) =>
        p.id === id
          ? {
              ...p,
              cerrado: true,
              fechaCierre: new Date().toLocaleString('es-AR'),
              usuarioCierre: 'Usuario Demo',
            }
          : p
      ),
    }));
  },
}));
