
import ResetPassword from "./pages/ResetPassword";
import Signup from "./pages/Signup";
import { getIncidents, getDashboardStats } from "./lib/dashboardApi";
import CampusMap from "./pages/CampusMap";
import Login from "./pages/Login";
import Settings from "./pages/Settings";
import Analytics from "./pages/Analytics";
import Cameras from "./pages/Cameras";
import CCTV from "./pages/CCTV";
import Risk from "./pages/Risk";
import Alerts from "./pages/Alerts";
import Incidents from "./pages/Incidents";

import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import {
  Users,
  AlertTriangle,
  Bell,
  Camera,
  ShieldCheck
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import "./App.css";


function Dashboard() {
  const [dbIncidents, setDbIncidents] = useState([]);

  const [stats, setStats] = useState({
    totalCitizens: 0,
    totalIncidents: 0,
    activeAlerts: 0,
    onlineCameras: 0,
    offlineCameras: 0,
    maintenanceCameras: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [dashboardStats, incidentData] = await Promise.all([
          getDashboardStats(),
          getIncidents()
        ]);

        setStats(dashboardStats);
        setDbIncidents(incidentData);

      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError(err.message || "Unable to load dashboard data.");

      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);


  const severityCounts = {
    low: dbIncidents.filter(
      (item) => item.severity?.toLowerCase() === "low"
    ).length,

    medium: dbIncidents.filter(
      (item) => item.severity?.toLowerCase() === "medium"
    ).length,

    high: dbIncidents.filter(
      (item) => item.severity?.toLowerCase() === "high"
    ).length,

    critical: dbIncidents.filter(
      (item) => item.severity?.toLowerCase() === "critical"
    ).length
  };


  const maxSeverity = Math.max(
    severityCounts.low,
    severityCounts.medium,
    severityCounts.high,
    severityCounts.critical,
    1
  );


  const statCards = [
    {
      title: "Registered Users",
      value: stats.totalCitizens,
      subtitle: "Total registered users",
      icon: <Users />,
      color: "blue"
    },
    {
      title: "Railway Incidents",
      value: stats.totalIncidents,
      subtitle: "All reported incidents",
      icon: <AlertTriangle />,
      color: "orange"
    },
    {
      title: "New Security Alerts",
      value: stats.activeAlerts,
      subtitle: "Require attention",
      icon: <Bell />,
      color: "red"
    },
    {
      title: "Online Station Cameras",
      value: stats.onlineCameras,
      subtitle: "Connected cameras",
      icon: <Camera />,
      color: "green"
    }
  ];


  const severityItems = [
    {
      name: "Low",
      value: severityCounts.low,
      className: "low-bar"
    },
    {
      name: "Medium",
      value: severityCounts.medium,
      className: "medium-bar"
    },
    {
      name: "High",
      value: severityCounts.high,
      className: "high-bar"
    },
    {
      name: "Critical",
      value: severityCounts.critical,
      className: "critical-bar"
    }
  ];


  return (
    <div className="dashboard-content">

      <header className="top-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>SMART RAILWAY STATION SECURITY SYSTEM</p>
        </div>

        <div className="admin-profile">
          <ShieldCheck size={22} />

          <div>
            <strong>Administrator</strong>
            <span>System Admin</span>
          </div>
        </div>
      </header>


      {loading && <p>Loading dashboard data...</p>}

      {error && (
        <p className="login-error">{error}</p>
      )}


      {/* Dashboard Statistics */}

      <section className="stats-container">

        {statCards.map((item) => (
          <div className="stat-card" key={item.title}>

            <div className={`stat-icon ${item.color}`}>
              {item.icon}
            </div>

            <h3>{item.title}</h3>

            <h2>
              {loading ? "..." : item.value}
            </h2>

            <span>{item.subtitle}</span>

          </div>
        ))}

      </section>


      {/* Severity and Camera Overview */}

      <section className="overview-grid">

        <div className="panel severity-panel">

          <h2>Railway Incidents by Severity</h2>

          <p className="panel-subtitle">
            Live database incident distribution
          </p>

          {severityItems.map((item) => (

            <div className="severity-item" key={item.name}>

              <div>
                <span>{item.name}</span>

                <strong>
                  {loading ? "..." : item.value}
                </strong>
              </div>

              <div className="severity-bar">

                <div
                  className={`bar ${item.className}`}
                  style={{
                    width: `${(item.value / maxSeverity) * 100}%`
                  }}
                />

              </div>

            </div>

          ))}

        </div>


        <div className="panel camera-panel">

          <h2>Station Camera Status</h2>

          <p className="panel-subtitle">
            Live database camera availability
          </p>


          <div className="camera-status">

            <span className="online-dot"></span>

            <span>Online</span>

            <strong>
              {loading ? "..." : stats.onlineCameras}
            </strong>

          </div>


          <div className="camera-status">

            <span className="offline-dot"></span>

            <span>Offline</span>

            <strong>
              {loading ? "..." : stats.offlineCameras}
            </strong>

          </div>


          <div className="camera-status">

            <span className="maintenance-dot"></span>

            <span>Maintenance</span>

            <strong>
              {loading ? "..." : stats.maintenanceCameras}
            </strong>

          </div>

        </div>

      </section>


      {/* Recent Railway Incidents */}

      <section className="panel incidents-panel">

        <div className="panel-heading">

          <div>
            <h2>Recent Railway Incidents</h2>

            <p className="panel-subtitle">
              Latest incidents from database
            </p>
          </div>

          <span className="live-label">
            ● LIVE DATA
          </span>

        </div>


        <div className="table-wrapper">

          <table>

            <thead>

              <tr>
                <th>Incident ID</th>
                <th>Station Location</th>
                <th>Incident Type</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Time</th>
              </tr>

            </thead>


            <tbody>

              {!loading && dbIncidents.length === 0 ? (

                <tr>
                  <td colSpan="6">
                    No railway incidents found in database.
                  </td>
                </tr>

              ) : (

                dbIncidents.slice(0, 5).map((incident) => (

                  <tr key={incident.id}>

                    <td>
                      {String(incident.id).slice(0, 8).toUpperCase()}
                    </td>

                    <td>
                      {incident.address || "Station location"}
                    </td>

                    <td>
                      {incident.incident_type || incident.title || "Incident"}
                    </td>

                    <td>

                      <span
                        className={`severity-tag ${(incident.severity || "low").toLowerCase()}`}
                      >
                        {incident.severity || "Unknown"}
                      </span>

                    </td>

                    <td>

                      <span className="status-tag">
                        {(incident.status || "Unknown").replaceAll("_", " ")}
                      </span>

                    </td>

                    <td>
                      {incident.created_at
                        ? new Date(incident.created_at).toLocaleString()
                        : "—"}
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </section>


      <p className="dashboard-footer">
        HawkMatrix AI • Railway Security Admin Dashboard
      </p>

    </div>
  );
}



function AdminLayout({ children }) {
  return (
    <div className="app-layout">

      <Sidebar />

      <main className="main-content">
        {children}
      </main>

    </div>
  );
}



function App() {
  return (

    <BrowserRouter>

      <Routes>

        {/* Login and Authentication */}

        <Route path="/" element={<Login />} />

        <Route path="/login" element={<Login />} />

        <Route path="/signup" element={<Signup />} />

        <Route path="/reset-password" element={<ResetPassword />} />


        {/* Admin Dashboard */}

        <Route
          path="/dashboard"
          element={
            <AdminLayout>
              <Dashboard />
            </AdminLayout>
          }
        />


        {/* Admin Pages */}

        <Route
          path="/settings"
          element={
            <AdminLayout>
              <Settings />
            </AdminLayout>
          }
        />

        <Route
          path="/analytics"
          element={
            <AdminLayout>
              <Analytics />
            </AdminLayout>
          }
        />

        <Route
          path="/cameras"
          element={
            <AdminLayout>
              <Cameras />
            </AdminLayout>
          }
        />

        <Route
          path="/cctv"
          element={
            <AdminLayout>
              <CCTV />
            </AdminLayout>
          }
        />

        <Route
          path="/risk"
          element={
            <AdminLayout>
              <Risk />
            </AdminLayout>
          }
        />

        <Route
          path="/alerts"
          element={
            <AdminLayout>
              <Alerts />
            </AdminLayout>
          }
        />

        <Route
          path="/incidents"
          element={
            <AdminLayout>
              <Incidents />
            </AdminLayout>
          }
        />


        {/* Citizen Map - To be converted into Railway Station Map */}

        <Route
          path="/map"
          element={<CampusMap />}
        />


        {/* Unknown URLs */}

        <Route path="*" element={<Login />} />

      </Routes>

    </BrowserRouter>

  );
}


export default App;
