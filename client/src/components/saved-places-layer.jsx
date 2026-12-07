import { useEffect, useState } from "react";
import { Marker } from "react-leaflet";
import L from "leaflet";
import { DATASETS } from "./geo-util.jsx";

export function SavedPlacesLayer() {
  const [places, setPlaces] = useState([]);

  // Load saved places for the locally signed-in user, anonymous users see none
  useEffect(() => {
    // Stores the signed-in user ID in browser local storage
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setPlaces([]);
      return;
    }

    let cancelled = false;
    // Encode user IDs before placing them in the request
    fetch(`/api/savedPlaces/${encodeURIComponent(userId)}`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load saved places");
        return response.json();
      })
      .then((savedPlaces) => {
        if (!cancelled) setPlaces(savedPlaces);
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) setPlaces([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Recreate markers from main map
  return places.map((place) => {
    const coordinates = place.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length !== 2) return null;

    // Split only at the first colon so feature IDs may themselves contain colons
    const [dataset, ...idParts] = place.feature_id.split(":");
    const featureId = idParts.join(":");
    const datasetInfo = DATASETS.find((item) => item.slug === dataset);
    // Older dataset entries can still use Leaflet's default icon
    const icon = datasetInfo
      ? L.icon({
          iconUrl: datasetInfo.icon,
          iconRetinaUrl: datasetInfo.icon,
          iconSize: [20, 20],
          iconAnchor: [20, 20],
        })
      : undefined;

    return (
      <Marker
        key={place.id}
        position={coordinates}
        icon={icon}
        eventHandlers={{
          click: () =>
            window.dispatchEvent(
              new CustomEvent("feature-selected", {
                detail: {
                  feature: place.feature,
                  coordinates,
                  dataset,
                  featureId,
                },
              }),
            ),
        }}
      ></Marker>
    );
  });
}
