export const SHAPE_LIMITS = {
  polygon: 10,
  rectangle: 10,
  circle: 5,
  lineString: 15,
} as const;

export type ShapeType = keyof typeof SHAPE_LIMITS;

export const MAP_CONFIG = {
  defaultCenter: { lat: 51.505, lng: -0.09 } as const,
  defaultZoom: 13,
  minZoom: 3,
  maxZoom: 18,
} as const;

export const SHAPE_COLORS = {
  polygon: '#3388ff',
  rectangle: '#ff3388',
  circle: '#33ff88',
  lineString: '#ff8833',
} as const;
