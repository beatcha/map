const osgb36 =
  "+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +datum=OSGB36 +units=m +no_defs";
const wgs84 = "EPSG:4326";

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
  const geometry = feature.geometry;
  let point;
  if (geometry?.type === "Point") {
    point = geometry.coordinates;
  } else {
    const rings = [];
    const collectRings = (coordinates) => {
      if (!Array.isArray(coordinates) || coordinates.length === 0) return;
      if (typeof coordinates[0] === "number") {
        rings.push(coordinates);
      } else if (
        Array.isArray(coordinates[0]) &&
        typeof coordinates[0][0] === "number"
      ) {
        rings.push(coordinates);
      } else {
        coordinates.forEach(collectRings);
      }
    };
    collectRings(geometry?.coordinates);
    const outerRing = rings[0];
    if (outerRing?.length) {
      const vertices = outerRing.filter(
        (coordinate) =>
          Array.isArray(coordinate) &&
          Number.isFinite(coordinate[0]) &&
          Number.isFinite(coordinate[1]),
      );
      if (vertices.length) {
        point = [
          vertices.reduce((sum, coordinate) => sum + coordinate[0], 0) /
            vertices.length,
          vertices.reduce((sum, coordinate) => sum + coordinate[1], 0) /
            vertices.length,
        ];
      }
    }
  }

  if (
    !Array.isArray(point) ||
    point.length < 2 ||
    !Number.isFinite(point[0]) ||
    !Number.isFinite(point[1])
  ) {
    return [NaN, NaN];
  }

  let lng, lat;

  if (crsName === "urn:ogc:def:crs:OGC:1.3:CRS84") {
    [lng, lat] = point;
  } else if (crsName === "urn:ogc:def:crs:EPSG::27700") {
    if (typeof proj4 !== "function") return [NaN, NaN];
    [lng, lat] = proj4(osgb36, wgs84, point);
  } else if (crsName === "EPSG:4326" || !crsName) {
    [lng, lat] = point;
  } else {
    return [NaN, NaN];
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
