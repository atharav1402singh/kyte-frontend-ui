import React, { useEffect, useState } from "react";
import API from "../utils/api";

const Dashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await API.get("/auth-check");
        setData(res.data);
      } catch (err) {
        setData({ message: "Unauthorized or invalid token ❌" });
      }
    };
    checkAuth();
  }, []);

  return (
    <div style={{ padding: "50px" }}>
      <h2>Dashboard</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
};

export default Dashboard;
