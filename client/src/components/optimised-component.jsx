"use client";
import React, { useEffect, useState } from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import libIcon from "/src/icons/svgs/library-v2.svg";
import "leaflet/dist/leaflet.css";

// Initialise all icon names + params
// iconArray and FileName array should be matching e.g. artgallery in slot 1 for both
const iconArray = [
  "art-gallery-v4",
  "library-v2",
  "tennis-court",
  "play-space",
];
const icon = "src/icons/svgs/" + iconArray[0] + ".svg";

const tempIcon = L.icon({
  iconUrl: icon,
  iconRetinaUrl: icon,
  iconSize: [20, 20],
  popupAnchor: [0, -20],
});

// Find all similar data formats and optimise into one function
// Loop through the different json file names with an array

const fileNames = [
  "art-galleries.geojson",
  "libraries.geojson",
  "universites.geojson",
];

// Files that dont work with the triple [0] select
//  "tennis-courts.geojson",
//   "play-space.geojson",
//   "community-gardens",
//   "green-space.geojson",
//   "public-toilets.geojson",

// Metrolink seperate
//  "metrolink-routes",
// "metrolink-stops",

// console.log(fileNames[0]);

export function DataLoader() {
  const [geoData, setGeoData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`data/${[fileNames[2]]}`)
      .then((res) =>
        res.ok ? res.json() : Promise.reject(`Status: ${res.status}`),
      )
      .then(setGeoData)
      .catch((err) => setError(err.message || err));
    console.log(fileNames[2]);
  }, []);

  if (!geoData) return;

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
            icon={tempIcon}
          ></Marker>
        );
      })}
    </>
  );
}
