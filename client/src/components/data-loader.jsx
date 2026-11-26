"use client";
import React, { useEffect, useState } from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

let lng, lat;

// Init reprojection
const osgb36 =
  "+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +datum=OSGB36 +units=m +no_defs";

const wgs84 = "EPSG:4326";

const DATASETS = [
  { file: "art-galleries.geojson", icon: "../../assets/art-gallery.svg" },
  { file: "libraries.geojson", icon: "../../assets/library.svg" },
  { file: "tennis-courts.geojson", icon: "../../assets/tennis-court.svg" },
  { file: "universities.geojson", icon: "../../assets/university.svg" },
  { file: "play-space.geojson", icon: "../../assets/play-space.svg" },
  { file: "public-toilets.geojson", icon: "../../assets/public-toilet.svg" },
  {
    file: "community-gardens.geojson",
    icon: "../../assets/community-garden.svg",
  },
];

export function DataLoader({ datasetIndex = 0 }) {
  const [geoData, setGeoData] = useState(null);
  const [error, setError] = useState(null);

  const activeDataset = DATASETS[datasetIndex];

  const customIcon = L.icon({
    iconUrl: activeDataset.icon,
    iconRetinaUrl: activeDataset.icon,
    iconSize: [15, 15],
    popupAnchor: [0, -20],
  });

  useEffect(() => {
    fetch(`data/${activeDataset.file}`)
      .then((res) =>
        res.ok ? res.json() : Promise.reject(`Status: ${res.status}`),
      )

      .then(setGeoData)
      .catch((err) => setError(err.message || err));
  }, []);

  if (!geoData) return;

  return (
    <>
      {geoData.features?.map((feature, index) => {
        const point = feature.geometry?.coordinates?.[0]?.[0]?.[0];

        const name = feature.properties.DISTNAME;

        // if (!point) return null;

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
          //Public toilets
          [lat, lng] = feature.geometry.coordinates;
        }
        //Handle metrolink next

        return (
          <Marker
            key={feature.id || index}
            position={[lng, lat]}
            icon={customIcon}
            id={null}
          >
            <Popup>{name}</Popup>
          </Marker>
        );
      })}
    </>
  );
}
