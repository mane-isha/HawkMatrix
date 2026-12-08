
import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";

import { supabase } from "../lib/supabase";

const COLORS = ["#36d399", "#fbbf24", "#60a5fa", "#f87171"];

function Analytics() {
  const [incidents, setIncidents] = useState([]);
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const [incidentResult, cameraResult] = await Promise.all([
          supabase
            .from("incidents")
            .select("id, severity, status, created_at"),

          supabase
            .from("cameras")
            .select("status")
        ]);

        if (incidentResult.error) throw incidentResult.error;
        if (cameraResult.error) throw cameraResult.error;

        setIncidents(incidentResult.data || []);
        setCameras(cameraResult.data || []);

      } catch (err) {
        console.error("Analytics loading error:", err);
        setError(err.message || "Unable to load railway analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  // Railway incident statistics
  const totalIncidents = incidents.length;

  const resolvedIncidents = incidents.filter(
    item => item.status === "resolved"
  ).length;

  const activeIncidents = incidents.filter(
    item => ["reported", "under_review", "confirmed"].includes(item.status)
  ).length;

  const resolutionRate = totalIncidents > 0
    ? ((resolvedIncidents / totalIncidents) * 100).toFixed(1)
    : "0.0";

  // Incident severity statistics
  const severityData = ["low", "medium", "high", "critical"].map(
    severity => ({
      name: severity.charAt(0).toUpperCase() + severity.slice(1),
      incidents: incidents.filter(
        item => item.severity?.toLowerCase() === severity
      ).length
    })
  );

  // Monthly railway incident trends: last 6 months
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.toLocaleString("en-IN", { month: "short" });
    const year = date.getFullYear();

    const count = incidents.filter(item => {
      if (!item.created_at) return false;

      const created = new Date(item.created_at);

      return (
        created.getMonth() === date.getMonth() &&
        created.getFullYear() === year
      );
    }).length;

    return { month, incidents: count };
  });

  // Railway incident status summary
  const statusData = [
    {
      name: "Resolved",
      value: incidents.filter(i => i.status === "resolved").length
    },
    {
      name: "Reported",
      value: incidents.filter(i => i.status === "reported").length
    },
    {
      name: "Under Review",
      value: incidents.filter(i => i.status === "under_review").length
    },
    {
      name: "Confirmed",
      value: incidents.filter(i => i.status === "confirmed").length
    }
  ].filter(item => item.value > 0);

  // Station camera status summary
  const cameraData = [
    {
      name: "Online",
      value: cameras.filter(c => c.status === "online").length
    },
    {
      name: "Offline",
      value: cameras.filter(c => c.status === "offline").length
    },
    {
      name: "Maintenance",
      value: cameras.filter(c => c.status === "maintenance").length
    }
  ];

  return (
    <div className="page-container">
      <div className="top-header">
        <div>
          <h1>Railway Security Analytics & Reports</h1>
          <p>
            Railway incident trends and station security statistics
          </p>
        </div>

        <div className="admin-profile">ADMIN</div>
      </div>

      {loading && <p>Loading railway analytics...</p>}
      {error && <p className="login-error">{error}</p>}

      <div className="stats-container">
        <div className="stat-card">
          <h3>Total Railway Incidents</h3>
          <h2>{loading ? "..." : totalIncidents}</h2>
        </div>

        <div className="stat-card">
          <h3>Resolved Incidents</h3>
          <h2>{loading ? "..." : resolvedIncidents}</h2>
        </div>

        <div className="stat-card">
          <h3>Active Incidents</h3>
          <h2>{loading ? "..." : activeIncidents}</h2>
        </div>

        <div className="stat-card">
          <h3>Incident Resolution Rate</h3>
          <h2>{loading ? "..." : `${resolutionRate}%`}</h2>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <h3>Railway Incidents by Severity</h3>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={severityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#aabbd0" />
              <YAxis stroke="#aabbd0" />
              <Tooltip />
              <Bar
                dataKey="incidents"
                fill="#60a5fa"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="analytics-card">
          <h3>Monthly Railway Incident Trends</h3>

          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" stroke="#aabbd0" />
              <YAxis stroke="#aabbd0" />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="incidents"
                stroke="#36d399"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="analytics-card">
          <h3>Incident Status Summary</h3>

          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {statusData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="analytics-card">
          <h3>Station CCTV Camera Status</h3>

          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={cameraData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {cameraData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="panel-subtitle">
        Analytics are calculated from available Supabase incident and camera
        records. They do not represent live passenger counts or AI detection
        statistics.
      </p>
    </div>
  );
}

export default Analytics;
