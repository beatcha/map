import { useEffect, useState } from "react";
import { Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DATASETS, getFeatureCoords } from "./geo-util.jsx";

export function DataLoader() {
  const [geoData, setGeoData] = useState(null);

  const datasetIndex = 0;
  const activeDataset = DATASETS[datasetIndex];

  const customIcon = L.icon({
    iconUrl: activeDataset.icon,
    iconRetinaUrl: activeDataset.icon,
    iconSize: [20, 20],
    popupAnchor: [0, -20],
  });

  useEffect(() => {
    fetch(`/data/${activeDataset.file}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(setGeoData)
      .catch(console.error);
  }, [activeDataset.file]);

  if (!geoData) return null;

  return (
    <>
      {geoData.features?.map((feature, index) => {
        const coords = getFeatureCoords(feature, geoData.crs?.properties?.name);
        const featureID = feature.properties.ID ?? feature.properties.id;

        if (!coords[0] || !coords[1]) return null;

        return (
          <Marker
            key={`${featureID}-${index}`}
            position={coords}
            icon={customIcon}
            eventHandlers={{
              click: () => {
                window.dispatchEvent(
                  new CustomEvent("feature-selected", {
                    detail: {
                      feature,
                      coordinates: coords,
                      dataset: activeDataset.slug,
                      featureId: featureID,
                    },
                  }),
                );
              },
            }}
          />
        );
      })}
    </>
  );
}
