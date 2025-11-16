import React from "react";
import API from "../utils/api";

const RideSummary = ({ pickup, drop, distanceKm, durationMin, fare }) => {
  const handleStartRide = async () => {
    try {
      const res = await API.post("/api/booking/start", {
        pickup,
        drop,
        distance: distanceKm,
        duration: durationMin,
        fare,
      });

      console.log("✅ Ride Booked:", res.data);
      alert(`Ride started successfully! 🚕\nRide ID: ${res.data.rideId}`);

      // 💳 Payment via Razorpay (Test mode)
      const options = {
        key: "rzp_test_YourKeyHere", // Replace with your test key
        amount: fare * 100, // in paisa
        currency: "INR",
        name: "Kyte Rides",
        description: "Ride Payment",
        image:
          "https://upload.wikimedia.org/wikipedia/commons/9/99/OOjs_UI_icon_mapPin-progressive.svg",
        handler: function (response) {
          alert("✅ Payment Successful: " + response.razorpay_payment_id);
        },
        prefill: {
          name: "Atharav Singh",
          email: "test@example.com",
          contact: "9999999999",
        },
        theme: {
          color: "#007bff",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert("❌ Ride booking failed!");
    }
  };

  const handleCancelRide = async () => {
    try {
      await API.post("/api/booking/cancel", { rideId: "temp" });
      alert("Ride cancelled ❌");
    } catch {
      alert("Failed to cancel ride");
    }
  };

  return (
    <div
      style={{
        background: "white",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        width: "400px",
        marginTop: "20px",
      }}
    >
      <h3>🚗 Ride Summary</h3>
      <p><b>Pickup:</b> {pickup}</p>
      <p><b>Drop:</b> {drop}</p>
      <p><b>📏 Distance:</b> {distanceKm} km</p>
      <p><b>⏱ ETA:</b> {durationMin} mins</p>
      <p><b>💰 Estimated Fare:</b> ₹{fare}</p>

      <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
        <button
          onClick={handleStartRide}
          style={{
            flex: 1,
            padding: "10px",
            borderRadius: "8px",
            background: "#28a745",
            color: "#fff",
            border: "none",
            cursor: "pointer",
          }}
        >
          Start Ride
        </button>
        <button
          onClick={handleCancelRide}
          style={{
            flex: 1,
            padding: "10px",
            borderRadius: "8px",
            background: "#dc3545",
            color: "#fff",
            border: "none",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default RideSummary;
