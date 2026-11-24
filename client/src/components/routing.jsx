const fetch = require("node-fetch");

const API_KEY = "YOUR_API_KEY"; // Replace with your OpenRouteService API key
const url =
  "https://api.heigit.org/openrouteservice/v2/directions/foot-walking?api_key=eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImE0M2Y4MDNiM2Q4OTQzMzhiOGE2ZjUxYzZkNDFiYmZkIiwiaCI6Im11cm11cjY0In0=&start=8.681495,49.41461&end=8.687872,49.420318";

const getDirections = async (start, end) => {
  const response = await fetch(`${url}?start=${start}&end=${end}`, {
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
  return data.routes;
};

// Example usage making a request with coordinates
const start = "8.681495,49.414446"; // Start point coordinates (longitude, latitude)
const end = "8.687872,49.420318"; // End point coordinates (longitude, latitude)

getDirections(start, end)
  .then((routes) => console.log(routes))
  .catch((error) => console.error("Error fetching directions:", error));
