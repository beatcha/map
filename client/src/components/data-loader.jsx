import { useEffect, useState } from "react";
import { Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DATASETS, getFeatureCoords } from "./geo-util.jsx";

const datasetCache = new Map();

// Make the data ready for the map
function toFeatures(features, dataset, crsName) {
  return features.map((feature, index) => ({
    feature,
    index,
    dataset,
    coords: getFeatureCoords(feature, crsName),
  }));
}

// Load Better's pages and keep one marker for each place
async function loadBetterFacilities(dataset, onPage) {
  const venues = new Map();
  const visitedPages = new Set();
  let pageUrl = dataset.api;

  while (pageUrl && !visitedPages.has(pageUrl)) {
    visitedPages.add(pageUrl);
    const response = await fetch(pageUrl);
    if (!response.ok) throw new Error(`Better API returned ${response.status}`);
    const page = await response.json();

    for (const item of page.items ?? []) {
      const place = item.data?.location;
      const latitude = place?.geo?.latitude;
      const longitude = place?.geo?.longitude;
      // Skip places we can't show on the map.
      if (
        item.state === "deleted" ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < 53.25 ||
        latitude > 53.65 ||
        longitude < -2.55 ||
        longitude > -1.95
      )
        continue;

      // Handling places showing up more than once in the feed
      const id = place["@id"] ?? `${latitude},${longitude}`;
      if (venues.has(id)) continue;
      venues.set(id, {
        type: "Feature",
        id: item.id,
        properties: {
          ID: item.id,
          name: place.name ?? item.data.name ?? "Better facility",
          description: place.description ?? item.data.description,
          url: item.data.url,
          activity: item.data.name,
          address: place.address,
          provider: item.data.provider?.name,
        },
        geometry: { type: "Point", coordinates: [longitude, latitude] },
      });
    }

    pageUrl = page.next;
    onPage(toFeatures([...venues.values()], dataset, "EPSG:4326"));
  }

  return toFeatures([...venues.values()], dataset, "EPSG:4326");
}

// Load data from either the API or a GeoJSON file
async function loadDataset(dataset, onPage) {
  if (!datasetCache.has(dataset.slug)) {
    const request = (async () => {
      if (dataset.api) return loadBetterFacilities(dataset, onPage);

      const response = await fetch(`/data/${dataset.file}`);
      if (!response.ok) throw new Error(`Could not load ${dataset.file}`);
      const data = await response.json();
      return toFeatures(
        data.features ?? [],
        dataset,
        data.crs?.properties?.name,
      );
    })().catch((error) => {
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

  // Ignore results if this layer is gone
  useEffect(() => {
    let cancelled = false;
    loadDataset(dataset, (pageFeatures) => {
      if (!cancelled) setFeatures(pageFeatures);
    })
      .then((data) => {
        if (!cancelled) setFeatures(data);
      })
      .catch(console.error);
    return () => {
      cancelled = true;
    };
  }, [dataset]);

  // Make a marker for each feature with usable coordinates
  return features?.map(({ feature, index, coords }) => {
    if (!Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) return null;
    // Source datasets use either uppercase or lowercase ID property names
    const featureID = feature.properties.ID ?? feature.properties.id;
    return (
      <Marker
        key={`${dataset.slug}-${featureID}-${index}`}
        position={coords}
        icon={customIcon}
        eventHandlers={{
          click: () => {
            // Tell the feature card which place was clicked
            window.dispatchEvent(
              new CustomEvent("feature-selected", {
                detail: {
                  feature,
                  coordinates: coords,
                  dataset: dataset.slug,
                  featureId: featureID,
                },
              }),
            );
          },
        }}
      />
    );
  });
}

export function DataLoader({ selectedDatasets = [] }) {
  // Only show the datasets the user picked
  return DATASETS.filter((dataset) =>
    selectedDatasets.includes(dataset.slug),
  ).map((dataset) => <DatasetLayer key={dataset.slug} dataset={dataset} />);
}
