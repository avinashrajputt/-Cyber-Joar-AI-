import { create } from 'zustand';
import type { DrawnFeature, DrawingMode } from '../types/features';
import { SHAPE_LIMITS } from '../config/shapeConfig';

interface MapStore {
  features: DrawnFeature[];
  drawingMode: DrawingMode;
  selectedFeatureId: string | null;
  addFeature: (feature: DrawnFeature) => void;
  removeFeature: (id: string) => void;
  updateFeature: (id: string, updates: Partial<DrawnFeature>) => void;
  setDrawingMode: (mode: DrawingMode) => void;
  setSelectedFeature: (id: string | null) => void;
  clearAllFeatures: () => void;
  getFeaturesByType: (type: string) => DrawnFeature[];
  canAddFeature: (type: string) => boolean;
}

export const useMapStore = create<MapStore>((set, get) => ({
  features: [],
  drawingMode: null,
  selectedFeatureId: null,

  addFeature: (feature) =>
    set((state) => ({
      features: [...state.features, feature],
      drawingMode: null,
    })),

  removeFeature: (id) =>
    set((state) => ({
      features: state.features.filter((f) => f.id !== id),
      selectedFeatureId: state.selectedFeatureId === id ? null : state.selectedFeatureId,
    })),

  updateFeature: (id, updates) =>
    set((state) => ({
      features: state.features.map((f) =>
        f.id === id ? { ...f, ...updates } : f
      ),
    })),

  setDrawingMode: (mode) =>
    set({ drawingMode: mode, selectedFeatureId: null }),

  setSelectedFeature: (id) =>
    set({ selectedFeatureId: id }),

  clearAllFeatures: () =>
    set({ features: [], selectedFeatureId: null }),

  getFeaturesByType: (type) =>
    get().features.filter((f) => f.type === type),

  canAddFeature: (type) => {
    const currentCount = get().getFeaturesByType(type).length;
    const limit = SHAPE_LIMITS[type as keyof typeof SHAPE_LIMITS];
    return currentCount < limit;
  },
}));
