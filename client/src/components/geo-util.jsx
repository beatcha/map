// import proj4 from "proj4";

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

// Returns [lat, lng] in standard WGS84 for any feature
export function getFeatureCoords(feature, crsName) {
  let lng, lat;
  const point = feature.geometry?.coordinates?.[0]?.[0]?.[0];

  if (crsName === "urn:ogc:def:crs:OGC:1.3:CRS84") {
    [lng, lat] = point;
  } else if (crsName === "urn:ogc:def:crs:EPSG::27700") {
    const [easting, northing] = point;
    [lng, lat] = proj4(osgb36, wgs84, [easting, northing]);
  } else if (crsName === "EPSG:4326") {
    [lng, lat] = feature.geometry.coordinates;
  }

  return [lat, lng];
}

export async function fetchFeatureCoords(slug, id) {
  const res = await fetch(`/data/${slug}.geojson`);
  const data = await res.json();

  const feature = data.features?.find(
    (f) => String(f.properties.ID) === String(id),
  );

  if (!feature) return null;

  return getFeatureCoords(feature, data.crs?.properties?.name); // returns [lat, lng]
}
