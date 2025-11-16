// src/pages/Dashboard.js
import React, { useEffect, useState } from "react";
import LeafletMap from "../components/LeafletMap";
import API from "../utils/api";
import socket from "../utils/socket";

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [location, setLocation] = useState({ lat: 0, lng: 0 });
  const [role, setRole] = useState("customer");
  const [rideSummary, setRideSummary] = useState(null);
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [razorpayKey, setRazorpayKey] = useState(null);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [dropCoords, setDropCoords] = useState(null);
  const [dropAddress, setDropAddress] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const backend = await API.get("/api");
        setData(backend.data);
      } catch {
        setData({ message: "Backend not reachable ❌" });
      }

      try {
        const keyRes = await API.get("/api/razorpay/key");
        setRazorpayKey(keyRes.data.key);
      } catch (e) {
        console.error("Key load error:", e);
      }
    })();
  }, []);

  // Live location send
  useEffect(() => {
    if (!navigator.geolocation) return;

    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const loc = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setLocation(loc);

        if (role === "driver") socket.emit("driverLocation", loc);
        else socket.emit("customerLocation", loc);
      },
      (err) => console.error(err),
      { enableHighAccuracy: true }
    );

    return () => navigator.geolocation.clearWatch(id);
  }, [role]);

  // Map callback
  const onRouteComputed = async (d) => {
    setDropAddress(d.drop);
    setDropCoords({ lat: d.drop_lat, lng: d.drop_lng });
    setRideSummary(d);

    try {
      const fareRes = await API.post("/api/fare/calculate", {
        distance_km: d.distance_km,
        duration_min: d.duration_min,
      });
      setEstimatedFare(fareRes.data.estimated_fare);
    } catch (e) {
      console.error("Fare error:", e);
    }
  };

  // Pay & Start ride
  const startRidePayment = async () => {
    if (!estimatedFare) return alert("Calculate route first.");

    const orderRes = await API.post("/api/payment/create-order", {
      amount: estimatedFare,
    });
    const order = orderRes.data.order;

    const options = {
      key: razorpayKey,
      amount: order.amount,
      currency: "INR",
      order_id: order.id,
      name: "Kyte Rides",
      description: "Ride Payment",

      handler: async (response) => {
        const verifyRes = await API.post("/api/payment/verify", {
          order_id: response.razorpay_order_id,
          payment_id: response.razorpay_payment_id,
          signature: response.razorpay_signature,

          rideMeta: {
            pickup: {
              lat: location.lat,
              lng: location.lng,
              address: "Current GPS",
            },
            drop: {
              lat: dropCoords.lat,
              lng: dropCoords.lng,
              address: dropAddress,
            },
            distance_km: rideSummary.distance_km,
            duration_min: rideSummary.duration_min,
            fare: estimatedFare,
          },
        });

        const ride = verifyRes.data.ride;

        socket.emit("join:ride", { rideId: ride.rideId });
        alert("🎉 Ride Confirmed! Ride ID: " + ride.rideId);
      },

      prefill: {
        name: "Kyte User",
        contact: "9999999999",
      },

      theme: { color: "#5568FE" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  return (
    <div style={{ padding: 20, fontFamily: "Poppins" }}>
      <h2>🚖 Kyte Dashboard ({role})</h2>

      <LeafletMap userLocation={location} onRouteComputed={onRouteComputed} />

      <div style={{ marginTop: 20 }}>
        <button
          onClick={() =>
            setRole((p) => (p === "customer" ? "driver" : "customer"))
          }
          style={{
            padding: "10px 16px",
            borderRadius: 8,
            background: role === "driver" ? "#28a745" : "#007bff",
            color: "#fff",
          }}
        >
          Switch to {role === "driver" ? "Customer" : "Driver"}
        </button>

        {estimatedFare && (
          <button
            onClick={startRidePayment}
            style={{
              marginLeft: 12,
              padding: "10px 16px",
              background: "#ff5722",
              color: "white",
              borderRadius: 8,
            }}
          >
            🚀 Pay & Start Ride
          </button>
        )}
      </div>

      {rideSummary && (
        <div style={{ marginTop: 20 }}>
          <h4>🚗 Ride Summary</h4>
          <p><b>Drop:</b> {rideSummary.drop}</p>
          <p><b>Distance:</b> {rideSummary.distance_km} km</p>
          <p><b>ETA:</b> {rideSummary.duration_min} mins</p>
          <p>
            <b>Estimated Fare:</b>{" "}
            <span style={{ color: "green" }}>₹{estimatedFare}</span>
          </p>
        </div>
      )}

      <div style={{ marginTop: 40 }}>
        <h4>Backend:</h4>
        <pre>{JSON.stringify(data, null, 2)}</pre>
      </div>
    </div>
  );
};

export default Dashboard;
