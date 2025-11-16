// src/components/DriverPanel.jsx
import React, { useState, useEffect } from "react";
import API from "../utils/api";
import socket from "../utils/socket";

const DriverPanel = ({ driverId }) => {
  const [assignedRide, setAssignedRide] = useState(null);

  useEffect(() => {
    // listen for assignments to this driver
    socket.on("ride:assigned", (payload) => {
      // payload may be global; check driver match in backend or payload.driver
      if (payload.ride && payload.ride.driver === driverId) {
        setAssignedRide(payload.ride);
      }
    });

    socket.on("ride:cancelled", ({ rideId }) => {
      if (assignedRide?.rideId === rideId) setAssignedRide(null);
    });

    return () => {
      socket.off("ride:assigned");
      socket.off("ride:cancelled");
    };
  }, [driverId, assignedRide]);

  const acceptRide = async () => {
    if (!assignedRide) return;
    // inform server via socket
    socket.emit("driver:accept", { rideId: assignedRide.rideId, driverId });
    // also call backend to mark driver accepted (optional)
    await API.post("/api/rides/accept", { rideId: assignedRide.rideId, driverId }).catch(console.warn);
  };

  const startRide = async () => {
    if (!assignedRide) return;
    await API.post("/api/rides/start", { rideId: assignedRide.rideId }).catch(console.warn);
    socket.emit("ride:started", { rideId: assignedRide.rideId, driverId });
  };

  const endRide = async () => {
    if (!assignedRide) return;
    await API.post("/api/rides/complete", { rideId: assignedRide.rideId }).catch(console.warn);
    socket.emit("ride:completed", { rideId: assignedRide.rideId, driverId });
    setAssignedRide(null);
  };

  return (
    <div style={{ padding: 12, background: "#fff", borderRadius: 8 }}>
      <h4>Driver Panel</h4>
      {assignedRide ? (
        <>
          <div><b>Ride:</b> {assignedRide.rideId}</div>
          <div><b>Pickup:</b> {assignedRide.pickup?.address || "—"}</div>
          <div><b>Drop:</b> {assignedRide.drop?.address || "—"}</div>
          <div style={{ marginTop: 8 }}>
            <button onClick={acceptRide} style={{ marginRight: 8 }}>Accept</button>
            <button onClick={startRide} style={{ marginRight: 8 }}>Start Ride</button>
            <button onClick={endRide} style={{ background: "#28a745", color:"#fff" }}>End Ride</button>
          </div>
        </>
      ) : (
        <div>No assigned rides yet — waiting...</div>
      )}
    </div>
  );
};

export default DriverPanel;
