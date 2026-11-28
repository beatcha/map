import { useEffect, useState } from "react";
import { Polyline, useMap } from "react-leaflet";

const API_KEY =
  "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImE0M2Y4MDNiM2Q4OTQzMzhiOGE2ZjUxYzZkNDFiYmZkIiwiaCI6Im11cm11cjY0In0";

export function Routing() {
  const [destination, setDestination] = useState(null);
  const [coordinates, setCoordinates] = useState([]);
  const map = useMap();

  useEffect(() => {
    const handleRouteRequest = (event) => {
      setDestination(event.detail.destination);
      setCoordinates([]);
    };

    window.addEventListener("route-to-feature", handleRouteRequest);
    return () =>
      window.removeEventListener("route-to-feature", handleRouteRequest);
  }, []);

  useEffect(() => {
    if (!destination) return undefined;

    let cancelled = false;

    const handleLocationFound = async (event) => {
      const { lat, lng } = event.latlng;
      const [destinationLat, destinationLng] = destination;

      const url = `https://api.heigit.org/openrouteservice/v2/directions/foot-walking?api_key=${API_KEY}=&start=${lng},${lat}&end=${destinationLng},${destinationLat}`;

      try {
        const response = await fetch(url, {
          headers: { Authorization: API_KEY },
        });
        if (!response.ok)
          throw new Error(`Directions request failed (${response.status})`);

        const data = await response.json();
        const route = data.features?.[0]?.geometry?.coordinates;
        if (!route?.length) throw new Error("No walking route was returned");

        const leafletCoordinates = route.map(([routeLng, routeLat]) => [
          routeLat,
          routeLng,
        ]);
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

    map.on("locationfound", handleLocationFound);
    map.on("locationerror", handleLocationError);
    map.locate({ setView: false });

    return () => {
      cancelled = true;
      map.off("locationfound", handleLocationFound);
      map.off("locationerror", handleLocationError);
    };
  }, [destination, map]);

  if (coordinates.length === 0) return null;

  return (
    <Polyline
      positions={coordinates}
      pathOptions={{ color: "red", weight: 5, opacity: 0.8 }}
    />
  );
}
