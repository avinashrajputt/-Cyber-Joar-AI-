import type { ShapeType } from '../config/shapeConfig';

export interface DrawnFeature {
  id: string;
  type: ShapeType;
  geometry: GeoJSON.Geometry;
  properties: {
    name: string;
    color: string;
    createdAt: Date;
  };
}

export type DrawingMode = ShapeType | null;

export interface FeatureCollection {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    geometry: GeoJSON.Geometry;
    properties: Record<string, any>;
  }>;
}
