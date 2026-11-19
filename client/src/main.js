// import { MapContainer, TileLayer, useMap } from "react-leaflet";

var cord;
var map = L.map("map").fitWorld().setView([53.483959, -2.244644], 13, 13);

var Thunderforest_Atlas = L.tileLayer(
  "https://api.thunderforest.com/atlas/{z}/{x}/{y}{r}.png?apikey={apikey}",
  {
    attribution:
      '&copy; <a href="http://www.thunderforest.com/">Thunderforest</a>, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    apikey: "6bfc48b69670482795b98c3a0e274e5a",
    maxZoom: 22,
    minZoom: 10,
  },
).addTo(map);

// make array of file names and loop through to condense code

var greenIcon = new L.icon({
  iconUrl: "green/green-space-v1.png",
  iconSize: [15, 15],
});

var toiletIcon = new L.icon({
  iconUrl: "/public-toilet-v1.png",
  iconSize: [15, 15],
});

var communityGardensIcon = new L.icon({
  iconUrl: "/community-gardens-v2.png",
  iconSize: [20, 20],
});

var tennisCourtIcon = new L.icon({
  iconUrl: "/tennis-court-v2.png",
  iconSize: [25, 25],
});

var deathCareIcon = new L.icon({
  iconUrl: "/deathcare-v3.png",
  iconSize: [20, 20],
});

var tramStopIcon = new L.icon({
  iconUrl: "/culture/art-gallery.png",
  iconSize: [15, 15],
});

var artGalleryIcon = new L.icon({
  iconUrl: "/culture/art-gallery-v2.png",
  iconSize: [15, 15],
});

var playSpaceIcon = new L.icon({
  iconUrl: "active/play-space-v1.png",
  iconSize: [20, 20],
});

var universityIcon = new L.icon({
  iconUrl: "/education/university.png",
  iconSize: [15, 15],
});

var libraryIcon = new L.icon({
  iconUrl: "/culture/library-v2.png",
  iconSize: [17.5, 17.5],
});

const osgb36 =
  "+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +datum=OSGB36 +units=m +no_defs";

const wgs84 = "EPSG:4326";

function greenSpace() {
  fetch("/data/manchester-green-space.geojson")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      return res.json();
    })
    .then(function (data) {
      for (let i = 0; i < 1000; i++) {
        cord = data.features[i].geometry.coordinates;
      }

      const osgb36 =
        "+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +datum=OSGB36 +units=m +no_defs";

      const wgs84 = "EPSG:4326";

      for (let i = 0; i < 1000; i++) {
        let easting, northing, lat, lng;
        easting = data.features[i].geometry.coordinates[0];
        northing = data.features[i].geometry.coordinates[1];

        [lng, lat] = proj4(osgb36, wgs84, [easting, northing]);

        marker = new L.marker([lat, lng], { icon: greenIcon }).addTo(map);
      }
    });
}

function publicToilets() {
  fetch("./public-toilets.geojson")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      return res.json();
    })
    .then(function (data) {
      var lng, lat;
      for (let i = 0; i < data.features.length; i++) {
        lng = data.features[i].geometry.coordinates[1];
        lat = data.features[i].geometry.coordinates[0];

        marker = new L.marker([lng, lat], { icon: toiletIcon }).addTo(map);
      }
    });
}

function communityGardens() {
  fetch("/data/cg.geojson")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      return res.json();
    })
    .then(function (data) {
      let lng, lat;
      const osgb36 =
        "+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +datum=OSGB36 +units=m +no_defs";

      const wgs84 = "EPSG:4326";

      for (let i = 0; i < data.features.length; i++) {
        const features = data.features[i];

        for (let i = 0; i < features.geometry.coordinates.length; i++) {
          const easting = features.geometry.coordinates[i][i][i][0];
          const northing = features.geometry.coordinates[i][i][i][1];

          [lng, lat] = proj4(osgb36, wgs84, [easting, northing]);

          marker = new L.marker([lat, lng], {
            icon: communityGardensIcon,
          }).addTo(map);
        }
      }
    });
}

function tennisCourts() {
  fetch("./tennis-courts.geojson")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      return res.json();
    })
    .then(function (data) {
      let lat, lng;
      for (let i = 0; i < data.features.length; i++) {
        const easting = data.features[i].geometry.coordinates[0][0][0][0];
        const northing = data.features[i].geometry.coordinates[0][0][0][1];

        [lng, lat] = proj4(osgb36, wgs84, [easting, northing]);
        marker = new L.marker([lat, lng], {
          icon: tennisCourtIcon,
        }).addTo(map);
      }
    });
}

function deathCare() {
  fetch("/data/deathcare.geojson")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      return res.json();
    })

    .then(
      function (data) {
        let lng, lat;
        for (let i = 0; i < data.features.length; i++) {
          const features = data.features;
          const easting = features[i].geometry.coordinates[0][0][0][0];
          const northing = features[i].geometry.coordinates[0][0][0][1];

          [lng, lat] = proj4(osgb36, wgs84, [easting, northing]);

          marker = new L.marker([lat, lng], {
            icon: deathCareIcon,
          }).addTo(map);
        }
      },
      // }
    );
}

function metroLinkLines() {
  fetch("/data/metrolink-routes.geojson")
    .then((res) => {
      return res.json();
    })
    .then(function (data) {
      let lng, lat, stroke, name;
      const features = data.features;

      for (let i = 0; i < features.length; i++) {
        stroke = features[i].properties.stroke;
        name = features[i].properties.name;

        for (let i = 0; i < features.length; i++) {
          lat = data.features[i].geometry.coordinates[0][0][1];
          lng = data.features[i].geometry.coordinates;

          L.geoJSON(features[i], {
            style: function (feature) {
              return {
                color: feature.properties.stroke,
                weight: 2.5,
              };
            },
          }).addTo(map);
        }
      }
    });
}

function metroLinkStops() {
  fetch("./metrolink-stops.geojson")
    .then((res) => {
      return res.json();
    })
    .then(function (data) {
      let lng, lat, stroke, name;
      const features = data.features;
      for (let i = 0; i < features.length; i++) {
        lng = features[i].geometry.coordinates[0];
        lat = features[i].geometry.coordinates[1];

        marker = new L.marker([lat, lng], {
          icon: tramStopIcon,
        }).addTo(map);
      }
    });
}

function playSpace() {
  fetch("/data/play-space.geojson")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      return res.json();
    })
    .then(function (data) {
      const features = data.features;
      for (let i = 0; i < features.length; i++) {
        const easting = features[i].geometry.coordinates[0][0][0][0];
        const northing = features[i].geometry.coordinates[0][0][0][1];

        [lng, lat] = proj4(osgb36, wgs84, [easting, northing]);
        marker = new L.marker([lat, lng], {
          icon: playSpaceIcon,
        }).addTo(map);
      }
    });
}

function universities() {
  fetch("/data/universities.geojson")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      return res.json();
    })
    .then(function (data) {
      const features = data.features;
      for (let i = 0; i < features.length; i++) {
        const easting = features[i].geometry.coordinates[0][0][0][0];
        const northing = features[i].geometry.coordinates[0][0][0][1];

        [lng, lat] = proj4(osgb36, wgs84, [easting, northing]);
        marker = new L.marker([lat, lng], {
          icon: universityIcon,
        }).addTo(map);
      }
    });
}

function libraries() {
  fetch("/data/libraries.geojson")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      return res.json();
    })
    .then(function (data) {
      const features = data.features;
      for (let i = 0; i < features.length; i++) {
        const lat = features[i].geometry.coordinates[0][0][0][1];
        const lng = features[i].geometry.coordinates[0][0][0][0];

        marker = new L.marker([lat, lng], {
          icon: libraryIcon,
        }).addTo(map);
      }
    });
}

function galleries() {
  fetch("/data/art-galleries.geojson")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
      return res.json();
    })
    .then(function (data) {
      const features = data.features;
      for (let i = 0; i < features.length; i++) {
        const lat = features[i].geometry.coordinates[0][0][0][1];
        const lng = features[i].geometry.coordinates[0][0][0][0];

        marker = new L.marker([lat, lng], {
          icon: artGalleryIcon,
        }).addTo(map);
      }
    });
}

// green space
// greenSpace();
// playSpace();
// communityGardens(); // fix TypeError: can't access property 1, features.geometry.coordinates[i][i] is undefined

//sports
// tennisCourts();

// deathCare();

// transport
// metroLinkLines();
// metroLinkStops();

//public interest
// universities();
// libraries();
galleries();
// listedBuildings();
// publicToilets();
