import { useEffect, useState } from "react";
import { Polyline, useMap } from "react-leaflet";

const API_KEY = import.meta.env.VITE_ORS_API_KEY;

export function Routing() {
  const [destination, setDestination] = useState(null);
  const [coordinates, setCoordinates] = useState([]);
  const map = useMap();

  // Receive destinations from feature cards and clear any previously drawn route
  useEffect(() => {
    const handleRouteRequest = (event) => {
      // A new destination removes the previous line while its route is fetched
      setDestination(event.detail.destination);
      setCoordinates([]);
    };

    window.addEventListener("route-to-feature", handleRouteRequest);
    return () =>
      window.removeEventListener("route-to-feature", handleRouteRequest);
  }, []);

  // Once a destination exists, get the user's position and ask ORS
  useEffect(() => {
    if (!destination) return undefined;

    let cancelled = false;

    const handleLocationFound = async (event) => {
      // Use the fresh browser location as the route's start point.
      const { lat, lng } = event.latlng;
      const [destinationLat, destinationLng] = destination;

      // ORS takes longitude/latitude pairs; Leaflet provides lat/lng.
      const url = `https://api.heigit.org/openrouteservice/v2/directions/foot-walking?api_key=${API_KEY}=&start=${lng},${lat}&end=${destinationLng},${destinationLat}`;

      try {
        const response = await fetch(url);

        // Directions are returned as a GeoJSON FeatureCollection
        const data = await response.json();
        const route = data.features?.[0]?.geometry?.coordinates;

        // Error catching
        if (!route?.length) throw new Error("No walking route was returned");

        // Convert the returned GeoJSON [lng, lat] points for Leaflet's [lat, lng].
        const leafletCoordinates = route.map(([routeLng, routeLat]) => [
          routeLat,
          routeLng,
        ]);
        // Do not let a response for an old destination overwrite a newer request
        if (cancelled) return;

        setCoordinates(leafletCoordinates);
        map.fitBounds(leafletCoordinates, { padding: [32, 32] });
      } catch (error) {
        if (!cancelled) console.error("Could not create walking route:", error);
      }
    };

    const handleLocationError = (event) => {
      console.error("Could not get your location for routing:", event.message);
    };

    // Listen before locating, since Leaflet reports location asynchronously
    map.on("locationfound", handleLocationFound);
    map.on("locationerror", handleLocationError);
    map.locate({ setView: false });

    return () => {
      cancelled = true;
      map.off("locationfound", handleLocationFound);
      map.off("locationerror", handleLocationError);
    };
  }, [destination, map]);

  // Render no overlay until a complete route has been received
  if (coordinates.length === 0) return null;

  return (
    <Polyline
      positions={coordinates}
      pathOptions={{ color: "red", weight: 5, opacity: 0.8 }}
    />
  );
}
