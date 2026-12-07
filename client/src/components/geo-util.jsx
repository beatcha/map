// British National Grid coordinates need conversion to WGS84 for Leaflet.
const osgb36 =
  "+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +datum=OSGB36 +units=m +no_defs";
const wgs84 = "EPSG:4326";

// dataset fetching, filter labels and map marker icon sources
export const DATASETS = [
  {
    slug: "art-galleries",
    file: "art-galleries.geojson",
    icon: "/assets/art-gallery.svg",
  },
  {
    slug: "libraries",
    file: "libraries.geojson",
    icon: "/assets/library.svg",
  },
  {
    slug: "tennis-courts",
    file: "tennis-courts.geojson",
    icon: "/assets/tennis-court.svg",
  },
  {
    slug: "universities",
    file: "universities.geojson",
    icon: "/assets/university.svg",
  },
  {
    slug: "play-space",
    file: "play-space.geojson",
    icon: "/assets/play-space.svg",
  },
  {
    slug: "public-toilets",
    file: "public-toilets.geojson",
    icon: "/assets/public-toilet.svg",
  },
  {
    slug: "community-gardens",
    file: "community-gardens.geojson",
    icon: "/assets/community-garden.svg",
  },
  {
    slug: "better-facilities",
    label: "Better facilities",
    api: "https://better-admin.org.uk/api/openactive/better/facility-uses",
    icon: "/assets/better.svg",
  },
];

// Returns [lat, lng] in standard WGS84 for any feature
export function getFeatureCoords(feature, crsName) {
  // Use point coordinates directly
  const geometry = feature.geometry;
  let point;
  if (geometry?.type === "Point") {
    point = geometry.coordinates;
  } else {
    // Use the first coordinate for polygonal features as their marker location
    point = geometry?.coordinates?.[0]?.[0];
    if (geometry?.type === "MultiPolygon") point = point?.[0];
  }

  let lng, lat;

  // GeoJSON sources use different coordinate reference names (CRS) projection types
  if (crsName === "urn:ogc:def:crs:OGC:1.3:CRS84") {
    [lng, lat] = point;
  } else if (crsName === "urn:ogc:def:crs:EPSG::27700") {
    // proj4 is loaded globally by index.html
    if (typeof proj4 !== "function") return [NaN, NaN];
    [lng, lat] = proj4(osgb36, wgs84, point);
  } else if (crsName === "EPSG:4326" || !crsName) {
    [lng, lat] = point;
  } else {
    return [NaN, NaN];
  }

  // Leaflet expects latitude first even though source GeoJSON stores longitude first
  return [lat, lng];
}

export async function fetchFeatureCoords(slug, id) {
  // Locate a feature by ID in its source file and return Leaflet [lat, lng]
  const res = await fetch(`/data/${slug}.geojson`);
  const data = await res.json();

  // Compare as strings because some use numeric IDs and others strings
  const feature = data.features?.find(
    (f) => String(f.properties.ID) === String(id),
  );

  if (!feature) return null;

  return getFeatureCoords(feature, data.crs?.properties?.name); // returns [lat, lng]
}
