// import dotenv from "dotenv";
import { useState, useEffect } from "react";
import { Polyline } from "react-leaflet";
import { fetchFeatureCoords } from "./geo-util";
// import { userLocation } from "./geolocation";

export function Routing() {
  const [coordinates, setCoordinates] = useState([]);

  const API_KEY =
    "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImE0M2Y4MDNiM2Q4OTQzMzhiOGE2ZjUxYzZkNDFiYmZkIiwiaCI6Im11cm11cjY0In0";

  // // Import user location function to get cords of users position, this will be fed to userStart
  // userLocation();

  // // get cords for chosen feature location (e.g. witworth art gallery) this will be fed to userEnd
  // async function getCordsForDirections() {
  //   const coords = await fetchFeatureCoords(
  //     "art-galleries",
  //     "55C60DAD-2953-4368-AE0E-D47856E39AD6",
  //   );
  // }
  // getCordsForDirections();

  const userStart = "-2.2493869421082686,53.475532587996234";
  const userEnd = "-2.2457322162078377,53.47490688395692";

  const url = `https://api.heigit.org/openrouteservice/v2/directions/foot-walking?api_key=${API_KEY}=&start=${userStart}&end=${userEnd}`;

  async function fetchDirections() {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: API_KEY,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Network response was not ok");
    }

    return await response.json();
  }

  async function process() {
    try {
      const directionsData = await fetchDirections();

      const rawCoords = directionsData.features[0].geometry.coordinates;

      // Flip [lng, lat] to [lat, lng] for Leaflet
      const leafletCoords = rawCoords.map((coord) => [coord[1], coord[0]]);

      setCoordinates(leafletCoords);
    } catch (error) {
      console.log("Error fetching coordinates:", error);
    }
  }

  useEffect(() => {
    process();
  }, []);

  function display() {
    if (coordinates.length === 0) return null;

    return (
      <Polyline
        positions={coordinates}
        pathOptions={{ color: "red", fillColor: "red", fillOpacity: 0.4 }}
      />
    );
  }

  return display();
}
