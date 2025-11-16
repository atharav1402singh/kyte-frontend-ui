// src/components/LeafletMap.jsx
import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const LeafletMap = ({ userLocation, onRouteComputed }) => {
  const mapRef = useRef(null);
  const routeLayer = useRef(null);

  const [drop, setDrop] = useState("");

  // INIT MAP
  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map("map", {
        center: [28.6139, 77.209],
        zoom: 13,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(mapRef.current);
    }
  }, []);

  // UPDATE USER MARKER
  useEffect(() => {
    if (!userLocation.lat) return;

    const marker = L.marker([userLocation.lat, userLocation.lng]).addTo(
      mapRef.current
    );
    marker.bindPopup("📍 You are here");

    mapRef.current.setView([userLocation.lat, userLocation.lng], 15);
  }, [userLocation]);

  // SEARCH DESTINATION
  const handleSearch = async () => {
    if (!drop) return alert("Enter destination");

    const geo = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${drop}`
    );
    const geoData = await geo.json();

    if (!geoData.length) return alert("Destination not found");

    const destLat = parseFloat(geoData[0].lat);
    const destLng = parseFloat(geoData[0].lon);

    const routeRes = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${userLocation.lng},${userLocation.lat};${destLng},${destLat}?overview=full&geometries=geojson`
    );
    const routeData = await routeRes.json();

    const dist = routeData.routes[0].distance / 1000;
    const duration = routeData.routes[0].duration / 60;

    if (routeLayer.current) mapRef.current.removeLayer(routeLayer.current);

    routeLayer.current = L.geoJSON(routeData.routes[0].geometry, {
      style: { color: "#007bff", weight: 5 },
    }).addTo(mapRef.current);

    mapRef.current.fitBounds(routeLayer.current.getBounds());

    // Send full data back to dashboard
    onRouteComputed({
      drop,
      drop_lat: destLat,
      drop_lng: destLng,
      distance_km: parseFloat(dist.toFixed(2)),
      duration_min: parseFloat(duration.toFixed(1)),
    });
  };

  return (
    <>
      {/* Search Box */}
      <div
        style={{
          position: "absolute",
          zIndex: 1000,
          background: "white",
          padding: 10,
          borderRadius: 8,
          left: 30,
          top: 80,
          display: "flex",
          gap: 6,
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        <input
          type="text"
          value={drop}
          onChange={(e) => setDrop(e.target.value)}
          placeholder="Enter destination..."
          style={{
            padding: 8,
            width: 220,
            border: "1px solid #ccc",
            borderRadius: 6,
          }}
        />
        <button
          onClick={handleSearch}
          style={{
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: 6,
            padding: "8px 14px",
            cursor: "pointer",
          }}
        >
          Go
        </button>
      </div>

      <div
        id="map"
        style={{
          height: "500px",
          width: "100%",
          borderRadius: 12,
          marginTop: 20,
        }}
      ></div>
    </>
  );
};

export default LeafletMap;
