import { useEffect, useState } from "react";
import { Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DATASETS, getFeatureCoords } from "./geo-util.jsx";

const datasetCache = new Map();

function loadDataset(dataset) {
  if (!datasetCache.has(dataset.slug)) {
    const request = fetch(`/data/${dataset.file}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) =>
        data.features?.map((feature, index) => ({
          feature,
          index,
          dataset,
          coords: getFeatureCoords(feature, data.crs?.properties?.name),
        })) ?? [],
      )
      .catch((error) => {
        datasetCache.delete(dataset.slug);
        throw error;
      });
    datasetCache.set(dataset.slug, request);
  }
  return datasetCache.get(dataset.slug);
}

function DatasetLayer({ dataset }) {
  const [features, setFeatures] = useState(null);
  const customIcon = L.icon({
    iconUrl: dataset.icon,
    iconRetinaUrl: dataset.icon,
    iconSize: [20, 20],
    popupAnchor: [0, -20],
  });

  useEffect(() => {
    let cancelled = false;
    loadDataset(dataset)
      .then((data) => {
        if (!cancelled) setFeatures(data);
      })
      .catch(console.error);
    return () => {
      cancelled = true;
    };
  }, [dataset]);

  return features?.map(({ feature, index, coords }) => {
    if (!Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) return null;
    const featureID = feature.properties.ID ?? feature.properties.id;
    return (
      <Marker
        key={`${dataset.slug}-${featureID}-${index}`}
        position={coords}
        icon={customIcon}
        eventHandlers={{
          click: () => {
            window.dispatchEvent(
              new CustomEvent("feature-selected", {
                detail: { feature, coordinates: coords, dataset: dataset.slug, featureId: featureID },
              }),
            );
          },
        }}
      />
    );
  });
}

export function DataLoader({ selectedDatasets = [] }) {
  return DATASETS
    .filter((dataset) => selectedDatasets.includes(dataset.slug))
    .map((dataset) => <DatasetLayer key={dataset.slug} dataset={dataset} />);
}
