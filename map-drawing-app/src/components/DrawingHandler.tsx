import { useEffect, useRef, useCallback } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import type { LeafletMouseEvent } from 'leaflet';
import { useMapStore } from '../store/mapStore';
import { SHAPE_COLORS } from '../config/shapeConfig';
import type { ShapeType } from '../config/shapeConfig';
import {
  checkOverlap,
  isFullyContained,
  trimOverlap,
  latLngsToGeoJSON,
  isPolygonalType,
} from '../utils/geometryUtils';
import type { DrawnFeature } from '../types/features';

const DrawingHandler: React.FC = () => {
  const map = useMap();
  const drawingMode = useMapStore((state) => state.drawingMode);
  const features = useMapStore((state) => state.features);
  const addFeature = useMapStore((state) => state.addFeature);
  const setDrawingMode = useMapStore((state) => state.setDrawingMode);
  const canAddFeature = useMapStore((state) => state.canAddFeature);

  const currentDrawing = useRef<L.Layer | null>(null);
  const drawingPoints = useRef<L.LatLng[]>([]);

  const createCirclePolygon = useCallback((
    center: L.LatLng,
    radius: number,
    points: number = 64
  ): GeoJSON.Geometry => {
    const coords: [number, number][] = [];
    
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * 2 * Math.PI;
      const dx = radius * Math.cos(angle);
      const dy = radius * Math.sin(angle);
      
      const lat = center.lat + (dy / 111320);
      const lng = center.lng + (dx / (111320 * Math.cos(center.lat * Math.PI / 180)));
      
      coords.push([lng, lat]);
    }
    
    coords.push(coords[0]);

    return {
      type: 'Polygon',
      coordinates: [coords],
    };
  }, []);

  const finishDrawing = useCallback((type: string, geometry: GeoJSON.Geometry) => {
    if (isPolygonalType(type)) {
      const existingPolygons = features
        .filter((f) => isPolygonalType(f.type))
        .map((f) => f.geometry);

      for (const existingGeom of existingPolygons) {
        if (isFullyContained(existingGeom, geometry)) {
          alert('Cannot draw: This shape is fully enclosed by an existing shape');
          setDrawingMode(null);
          return;
        }
      }

      let hasOverlap = false;
      for (const existingGeom of existingPolygons) {
        if (checkOverlap(geometry, existingGeom)) {
          hasOverlap = true;
          break;
        }
      }

      if (hasOverlap) {
        const trimmedGeometry = trimOverlap(geometry, existingPolygons);
        
        if (!trimmedGeometry) {
          alert('Cannot draw: Shape completely overlaps with existing shapes');
          setDrawingMode(null);
          return;
        }

        geometry = trimmedGeometry;
        console.log('Overlap detected and trimmed automatically');
      }
    }

    const feature: DrawnFeature = {
      id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: type as ShapeType,
      geometry,
      properties: {
        name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${features.filter((f) => f.type === type).length + 1}`,
        color: SHAPE_COLORS[type as keyof typeof SHAPE_COLORS] || '#3388ff',
        createdAt: new Date(),
      },
    };

    addFeature(feature);
    drawingPoints.current = [];
  }, [features, setDrawingMode, addFeature]);

  const startPolygonDrawing = useCallback(() => {
    drawingPoints.current = [];
    let tempPolyline: L.Polyline | null = null;

    const onMapClick = (e: LeafletMouseEvent) => {
      drawingPoints.current.push(e.latlng);

      if (tempPolyline) {
        map.removeLayer(tempPolyline);
      }

      tempPolyline = L.polyline(drawingPoints.current, {
        color: SHAPE_COLORS.polygon,
        weight: 3,
      }).addTo(map);
    };

    const onMapDblClick = (e: LeafletMouseEvent) => {
      e.originalEvent.preventDefault();
      
      if (drawingPoints.current.length < 3) {
        alert('A polygon must have at least 3 points');
        return;
      }

      if (tempPolyline) {
        map.removeLayer(tempPolyline);
      }

      const coords = latLngsToGeoJSON(drawingPoints.current);
      coords.push(coords[0]);

      finishDrawing('polygon', {
        type: 'Polygon',
        coordinates: [coords],
      });
    };

    map.on('click', onMapClick);
    map.on('dblclick', onMapDblClick);
  }, [map, finishDrawing]);

  const startRectangleDrawing = useCallback(() => {
    let firstPoint: L.LatLng | null = null;
    let tempRectangle: L.Rectangle | null = null;

    const onMapClick = (e: LeafletMouseEvent) => {
      if (!firstPoint) {
        firstPoint = e.latlng;

        const onMouseMove = (moveEvent: LeafletMouseEvent) => {
          if (tempRectangle) {
            map.removeLayer(tempRectangle);
          }

          const bounds = L.latLngBounds(firstPoint!, moveEvent.latlng);
          tempRectangle = L.rectangle(bounds, {
            color: SHAPE_COLORS.rectangle,
            weight: 3,
            fillOpacity: 0.2,
          }).addTo(map);
        };

        map.on('mousemove', onMouseMove);
      } else {
        map.off('mousemove');
        
        if (tempRectangle) {
          map.removeLayer(tempRectangle);
        }

        const bounds = L.latLngBounds(firstPoint, e.latlng);
        const ne = bounds.getNorthEast();
        const sw = bounds.getSouthWest();
        const nw = L.latLng(ne.lat, sw.lng);
        const se = L.latLng(sw.lat, ne.lng);

        const coords = latLngsToGeoJSON([sw, se, ne, nw, sw]);

        finishDrawing('rectangle', {
          type: 'Polygon',
          coordinates: [coords],
        });
      }
    };

    map.on('click', onMapClick);
  }, [map, finishDrawing]);

  const startCircleDrawing = useCallback(() => {
    let centerPoint: L.LatLng | null = null;
    let tempCircle: L.Circle | null = null;

    const onMapClick = (e: LeafletMouseEvent) => {
      if (!centerPoint) {
        centerPoint = e.latlng;

        const onMouseMove = (moveEvent: LeafletMouseEvent) => {
          if (tempCircle) {
            map.removeLayer(tempCircle);
          }

          const radius = centerPoint!.distanceTo(moveEvent.latlng);
          tempCircle = L.circle(centerPoint!, {
            radius,
            color: SHAPE_COLORS.circle,
            weight: 3,
            fillOpacity: 0.2,
          }).addTo(map);
        };

        map.on('mousemove', onMouseMove);
      } else {
        map.off('mousemove');
        
        if (tempCircle) {
          map.removeLayer(tempCircle);
        }

        const radius = centerPoint.distanceTo(e.latlng);
        
        const circlePolygon = createCirclePolygon(centerPoint, radius, 64);

        finishDrawing('circle', circlePolygon);
      }
    };

    map.on('click', onMapClick);
  }, [map, finishDrawing, createCirclePolygon]);

  const startLineStringDrawing = useCallback(() => {
    drawingPoints.current = [];
    let tempPolyline: L.Polyline | null = null;

    const onMapClick = (e: LeafletMouseEvent) => {
      drawingPoints.current.push(e.latlng);

      if (tempPolyline) {
        map.removeLayer(tempPolyline);
      }

      tempPolyline = L.polyline(drawingPoints.current, {
        color: SHAPE_COLORS.lineString,
        weight: 3,
      }).addTo(map);
    };

    const onMapDblClick = (e: LeafletMouseEvent) => {
      e.originalEvent.preventDefault();
      
      if (drawingPoints.current.length < 2) {
        alert('A line must have at least 2 points');
        return;
      }

      if (tempPolyline) {
        map.removeLayer(tempPolyline);
      }

      const coords = latLngsToGeoJSON(drawingPoints.current);

      finishDrawing('lineString', {
        type: 'LineString',
        coordinates: coords,
      });
    };

    map.on('click', onMapClick);
    map.on('dblclick', onMapDblClick);
  }, [map, finishDrawing]);

  useEffect(() => {
    if (!drawingMode) {
      if (currentDrawing.current) {
        map.removeLayer(currentDrawing.current);
        currentDrawing.current = null;
      }
      drawingPoints.current = [];
      map.off('click');
      map.off('dblclick');
      return;
    }

    if (!canAddFeature(drawingMode)) {
      alert(`Maximum limit reached for ${drawingMode}s`);
      setDrawingMode(null);
      return;
    }

    switch (drawingMode) {
      case 'polygon':
        startPolygonDrawing();
        break;
      case 'rectangle':
        startRectangleDrawing();
        break;
      case 'circle':
        startCircleDrawing();
        break;
      case 'lineString':
        startLineStringDrawing();
        break;
    }

    return () => {
      map.off('click');
      map.off('dblclick');
      map.off('mousemove');
    };
  }, [drawingMode, map, canAddFeature, setDrawingMode, startPolygonDrawing, startRectangleDrawing, startCircleDrawing, startLineStringDrawing]);

  return null;
};

export default DrawingHandler;
