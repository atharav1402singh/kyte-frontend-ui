// src/components/LocationSearch.js
import React, { useState } from "react";

const Nominatim_URL = "https://nominatim.openstreetmap.org/search?format=json&q=";

const LocationSearch = ({ onSelect }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    try {
      const res = await fetch(`${Nominatim_URL}${encodeURIComponent(query)}&limit=5`);
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error("Search error:", err);
    }
  };

  const handleSelect = (place) => {
    setResults([]);
    setQuery(place.display_name);
    onSelect({
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon),
      name: place.display_name,
    });
  };

  return (
    <div
      style={{
        background: "#fff",
        padding: "10px",
        borderRadius: "10px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
        width: "320px",
        fontFamily: "Arial",
      }}
    >
      <form onSubmit={handleSearch} style={{ display: "flex" }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search destination..."
          style={{
            flex: 1,
            padding: "8px",
            border: "1px solid #ccc",
            borderRadius: "6px",
          }}
        />
        <button
          type="submit"
          style={{
            marginLeft: "8px",
            padding: "8px 14px",
            border: "none",
            background: "#007bff",
            color: "white",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Go
        </button>
      </form>

      {results.length > 0 && (
        <ul
          style={{
            listStyle: "none",
            marginTop: "8px",
            maxHeight: "160px",
            overflowY: "auto",
            padding: 0,
          }}
        >
          {results.map((place) => (
            <li
              key={place.place_id}
              onClick={() => handleSelect(place)}
              style={{
                padding: "6px 8px",
                cursor: "pointer",
                borderBottom: "1px solid #eee",
              }}
            >
              {place.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LocationSearch;
