import { useEffect, useState } from "react";
import { Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DATASETS, getFeatureCoords } from "./geo-util.jsx";

const datasetCache = new Map();

const MANCHESTER_BOUNDS = {
  south: 53.25,
  north: 53.65,
  west: -2.55,
  east: -1.95,
};

function toFacilityFeatures(facilitiesByVenue, dataset) {
  return [...facilitiesByVenue.values()].map((feature, index) => ({
    feature,
    index,
    dataset,
    coords: getFeatureCoords(feature, "EPSG:4326"),
  }));
}

async function loadBetterFacilities(dataset, onPage) {
  const facilitiesByVenue = new Map();
  let pageUrl = dataset.api;
  const visitedPages = new Set();

  while (pageUrl) {
    if (visitedPages.has(pageUrl)) break;
    visitedPages.add(pageUrl);
    const response = await fetch(pageUrl);
    if (!response.ok) throw new Error(`Better API returned ${response.status}`);
    const page = await response.json();

    for (const item of page.items ?? []) {
      if (item.state === "deleted") continue;
      const place = item.data?.location;
      const latitude = place?.geo?.latitude;
      const longitude = place?.geo?.longitude;
      if (!place || !Number.isFinite(latitude) || !Number.isFinite(longitude))
        continue;
      if (
        latitude < MANCHESTER_BOUNDS.south ||
        latitude > MANCHESTER_BOUNDS.north ||
        longitude < MANCHESTER_BOUNDS.west ||
        longitude > MANCHESTER_BOUNDS.east
      )
        continue;

      const venueId = place["@id"] ?? `${latitude},${longitude}`;
      if (facilitiesByVenue.has(venueId)) continue;
      const feature = {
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
      };
      facilitiesByVenue.set(venueId, feature);
    }

    onPage(toFacilityFeatures(facilitiesByVenue, dataset));
    pageUrl = page.next ?? null;
  }

  return toFacilityFeatures(facilitiesByVenue, dataset);
}

function loadDataset(dataset, onPage) {
  if (!datasetCache.has(dataset.slug)) {
    const request = (
      dataset.api
        ? loadBetterFacilities(dataset, onPage)
        : fetch(`/data/${dataset.file}`)
            .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
            .then(
              (data) =>
                data.features?.map((feature, index) => ({
                  feature,
                  index,
                  dataset,
                  coords: getFeatureCoords(feature, data.crs?.properties?.name),
                })) ?? [],
            )
    ).catch((error) => {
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
  return DATASETS.filter((dataset) =>
    selectedDatasets.includes(dataset.slug),
  ).map((dataset) => <DatasetLayer key={dataset.slug} dataset={dataset} />);
}
