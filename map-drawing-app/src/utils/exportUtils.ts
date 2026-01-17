import type { FeatureCollection, DrawnFeature } from '../types/features';

export const exportToGeoJSON = (features: DrawnFeature[]): FeatureCollection => {
  return {
    type: 'FeatureCollection',
    features: features.map((feature) => ({
      type: 'Feature',
      geometry: feature.geometry,
      properties: {
        id: feature.id,
        type: feature.type,
        name: feature.properties.name,
        color: feature.properties.color,
        createdAt: feature.properties.createdAt.toISOString(),
      },
    })),
  };
};

export const downloadGeoJSON = (
  geojson: FeatureCollection,
  filename: string = 'features.geojson'
): void => {
  const dataStr = JSON.stringify(geojson, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};
