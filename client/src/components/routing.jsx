// import dotenv from "dotenv";
import { Polyline, FeatureGroup, Marker } from "react-leaflet";

export function Routing() {
  const API_KEY =
    "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImE0M2Y4MDNiM2Q4OTQzMzhiOGE2ZjUxYzZkNDFiYmZkIiwiaCI6Im11cm11cjY0In0";

  const userStart = "-2.2493869421082686, 53.475532587996234 ";
  const userEnd = "-2.2457322162078377,53.47490688395692";

  const url = `https://api.heigit.org/openrouteservice/v2/directions/foot-walking?api_key=${API_KEY}=&start=${userStart}&end=${userEnd}`;

  const getDirections = async () => {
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

    const data = await response.json();
    console.log(data.features[0].geometry.coordinates[0]);
    return data.routes;
  };

  getDirections(userStart, userEnd);
}

export function RouteLine() {
  const pos = [
    [36.460353, 126.440674],
    [34.789594, 135.438084], //to jpn
    [36.460353, 126.440674],
    [55.410343, 37.902312], //to rus
    [36.460353, 126.440674],
    [40.085148, 116.552407], //to chi
  ];

  <FeatureGroup>{<Polyline positions={pos} color="red" />}</FeatureGroup>;
}
