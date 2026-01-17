import * as turf from '@turf/turf';
import type { Polygon, Position } from 'geojson';

export const checkOverlap = (
  geom1: GeoJSON.Geometry,
  geom2: GeoJSON.Geometry
): boolean => {
  try {
    const poly1 = turf.polygon(
      (geom1 as Polygon).coordinates as Position[][]
    );
    const poly2 = turf.polygon(
      (geom2 as Polygon).coordinates as Position[][]
    );

    const intersection = turf.intersect(
      turf.featureCollection([poly1, poly2])
    );
    
    return intersection !== null;
  } catch (error) {
    console.error('Error checking overlap:', error);
    return false;
  }
};

export const isFullyContained = (
  outer: GeoJSON.Geometry,
  inner: GeoJSON.Geometry
): boolean => {
  try {
    const outerPoly = turf.polygon(
      (outer as Polygon).coordinates as Position[][]
    );
    const innerPoly = turf.polygon(
      (inner as Polygon).coordinates as Position[][]
    );

    return turf.booleanContains(outerPoly, innerPoly);
  } catch (error) {
    console.error('Error checking containment:', error);
    return false;
  }
};

export const trimOverlap = (
  newGeometry: GeoJSON.Geometry,
  existingGeometries: GeoJSON.Geometry[]
): GeoJSON.Geometry | null => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let resultPoly: any = turf.polygon(
      (newGeometry as Polygon).coordinates as Position[][]
    );

    for (const existingGeom of existingGeometries) {
      const existingPoly = turf.polygon(
        (existingGeom as Polygon).coordinates as Position[][]
      );

      const difference = turf.difference(
        turf.featureCollection([resultPoly, existingPoly])
      );

      if (!difference) {
        return null;
      }

      resultPoly = difference;
    }

    return resultPoly.geometry;
  } catch (error) {
    console.error('Error trimming overlap:', error);
    return newGeometry;
  }
};

export const latLngsToGeoJSON = (latlngs: Array<{ lat: number; lng: number }>): Position[] => {
  return latlngs.map((latlng) => [latlng.lng, latlng.lat]);
};

export const isPolygonalType = (type: string): boolean => {
  return ['polygon', 'rectangle', 'circle'].includes(type.toLowerCase());
};
