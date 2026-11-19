"use client";
import React, { useEffect, useState } from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import ag from "../icons/svgs/art-gallery-v4.svg";
import "leaflet/dist/leaflet.css";

const iconArray = ["art-gallery-v4", "library-v2"];
const icon = "src/icons/svgs/" + iconArray[0] + ".svg";

const artGalleryIcon = L.icon({
  iconUrl: "`${icon}`",
  iconRetinaUrl: icon,
  iconSize: [20, 20],
  popupAnchor: [0, -20],
});

export function Galleries() {
  const [geoData, setGeoData] = useState(null);

  const fileNames = ["art-galleries.geojson", "libraries.csv"];

  useEffect(() => {
    fetch("/data/art-galleries.geojson")
      .then((res) =>
        res.ok ? res.json() : Promise.reject(`Status: ${res.status}`),
      )
      .then(setGeoData)
      .catch((err) => setError(err.message || err));
  }, []);

  if (!geoData) return <div>Loading galleries...</div>;

  return (
    <>
      {geoData.features?.map((feature, index) => {
        const point = feature.geometry?.coordinates?.[0]?.[0]?.[0];
        if (!point) return null;

        const [lng, lat] = point;

        return (
          <Marker
            key={feature.id || index}
            position={[lat, lng]}
            icon={artGalleryIcon}
          >
            <Popup>{feature.properties?.name || "Art Gallery"}</Popup>
          </Marker>
        );
      })}
    </>
  );
}
