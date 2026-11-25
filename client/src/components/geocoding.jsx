export function Geocode() {
  var request = new XMLHttpRequest();

  request.open(
    "GET",
    "https://api.heigit.org/pelias/v1/autocomplete?api_key=eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImE0M2Y4MDNiM2Q4OTQzMzhiOGE2ZjUxYzZkNDFiYmZkIiwiaCI6Im11cm11cjY0In0=&text=10 brightwell walk",
  );

  request.setRequestHeader(
    "Accept",
    "application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8",
  );

  request.onreadystatechange = function () {
    // console.log("Headers:", this.getAllResponseHeaders());
    // console.log("Body:", this.responseText);
  };

  request.send();
}
