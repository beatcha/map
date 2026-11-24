"use client";
import React, { useEffect, useState } from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import libIcon from "/src/icons/svgs/library-v2.svg";
import "leaflet/dist/leaflet.css";

let lng, lat;

// Init reprojection
const osgb36 =
  "+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +datum=OSGB36 +units=m +no_defs";

const wgs84 = "EPSG:4326";

// Initialise all icon names + params
// iconArray and FileName array should be matching e.g. artgallery in slot 1 for both
const iconArray = [
  "art-gallery-v4",
  "library-v2",
  "tennis-court",
  "universities",
  "play-space",
];
const icon = "src/icons/svgs/" + iconArray[2] + ".svg";

const tempIcon = L.icon({
  iconUrl: icon,
  iconRetinaUrl: icon,
  iconSize: [20, 20],
  popupAnchor: [0, -20],
});

// Find all similar data formats and optimise into one function
// Loop through the different json file names with an array

// create object with filename array and icon array
// match them up for each different dataset

const fileNames = [
  "art-galleries.geojson", //Y
  "libraries.geojson", //Y
  "tennis-courts.geojson", //Y
  "universities.geojson", //Y
  "play-space.geojson", //Y
  "community-gardens.geojson", // fix lag //Y
  "public-toilets.geojson", //N
  "metrolink-routes.geojson",
  "metrolink-stops.geojson",
];

// datasets that need reprojected from BNG to WSG84
//  "tennis-courts.geojson",
// "universities.geojson",
//   "play-space.geojson",
//   "community-gardens",

// Files that don't need reprojected by default
// "art-galleries.geojson",
// "libraries.geojson",

// public toilet doesnt use same array picking pattern
//   "public-toilets.geojson",

// Metrolink seperate
//  "metrolink-routes",
// "metrolink-stops",
let array = [];
export function DataLoader() {
  const [geoData, setGeoData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`data/${[fileNames[7]]}`)
      .then((res) =>
        res.ok ? res.json() : Promise.reject(`Status: ${res.status}`),
      )

      // push each data item into an array and extract a name, metadata, iconUrl property
      // .then((data) => {
      //   //
      //   array.push({
      //     name: "",
      //     coordType: "",
      //     icon; "",

      //   })
      // })
      .then(setGeoData)
      .catch((err) => setError(err.message || err));
  }, []);

  if (!geoData) return;

  return (
    <>
      {geoData.features?.map((feature, index) => {
        const point = feature.geometry?.coordinates?.[0]?.[0]?.[0];
        // console.log(point);
        if (!point) return null;

        // if else statement to handle reprojection
        // declare lng, lat = point (galleries + libraries using normal lat lng projection)
        // then if > 56 (lng,lat highest value) it will be BNG easting + northing
        // so reproject with proj4 function

        // Each geojson file has a projection type in its header:
        // Make an if else statement using reg ex for either CRS84 or EPSG::27700
        // console.log(geoData.crs.properties.name);

        if (geoData.crs.properties.name == "urn:ogc:def:crs:OGC:1.3:CRS84") {
          // Handling galleries and libraries
          [lat, lng] = point;
        }
        if (geoData.crs.properties.name == "urn:ogc:def:crs:EPSG::27700") {
          // Everything else
          const [easting, northing] = point;
          [lat, lng] = proj4(osgb36, wgs84, [easting, northing]);
        }
        if (geoData.crs.properties.name == "EPSG:4326") {
          // Handling Public Toilets
          lng = geoData.features[0].geometry.coordinates[0];
          lat = geoData.features[0].geometry.coordinates[0];
          console.log(lat, lng);
        }

        // public toilets do not use same array picker pattern as rest

        return (
          <Marker
            key={feature.id || index}
            position={[lng, lat]}
            icon={tempIcon}
          ></Marker>
        );
      })}
    </>
  );
}
