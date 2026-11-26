"use client";
import React, { useEffect, useState } from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useNavigate } from "react-router-dom";

// Init reprojection
const osgb36 =
  "+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +datum=OSGB36 +units=m +no_defs";

const wgs84 = "EPSG:4326";

export const DATASETS = [
  {
    slug: "art-galleries",
    file: "art-galleries.geojson",
    icon: "../../assets/art-gallery.svg",
  },
  {
    slug: "libraries",
    file: "libraries.geojson",
    icon: "../../assets/library.svg",
  },
  {
    slug: "tennis-courts",
    file: "tennis-courts.geojson",
    icon: "../../assets/tennis-court.svg",
  },
  {
    slug: "universities",
    file: "universities.geojson",
    icon: "../../assets/university.svg",
  },
  {
    slug: "play-space",
    file: "play-space.geojson",
    icon: "../../assets/play-space.svg",
  },
  {
    slug: "public-toilets",
    file: "public-toilets.geojson",
    icon: "../../assets/public-toilet.svg",
  },
  {
    slug: "community-gardens",
    file: "community-gardens.geojson",
    icon: "../../assets/community-garden.svg",
  },
];

export function DataLoader({ datasetIndex = 3 }) {
  const [geoData, setGeoData] = useState(null);
  const navigate = useNavigate();
  const activeDataset = DATASETS[datasetIndex];

  const customIcon = L.icon({
    iconUrl: activeDataset.icon,
    iconRetinaUrl: activeDataset.icon,
    iconSize: [15, 15],
    popupAnchor: [0, -20],
  });

  useEffect(() => {
    fetch(`/data/${activeDataset.file}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(setGeoData)
      .catch(console.error);
  }, [activeDataset.file]);

  if (!geoData) return;

  return (
    <>
      {geoData.features?.map((feature, index) => {
        let lng, lat;
        const point = feature.geometry?.coordinates?.[0]?.[0]?.[0];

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

        const itemId = `${activeDataset.slug}-${index}`;
        const name = feature.properties.DISTNAME || "Unnamed Location";

        return (
          <Marker
            key={feature.id || index}
            position={[lng, lat]}
            icon={customIcon}
            id={null}
            eventHandlers={{
              click: () => navigate(`/location/${itemId}`),
            }}
          ></Marker>
        );
      })}
    </>
  );
}
