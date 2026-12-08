
import React, { useState } from "react";
import {
  Camera,
  Wifi,
  WifiOff,
  Wrench,
  Search,
  MapPin,
} from "lucide-react";

const initialCameras = [
  {
    id: "CAM-001",
    name: "Platform 1 Camera",
    location: "Platform 1",
    status: "Offline",
  },
  {
    id: "CAM-002",
    name: "Platform 2 Camera",
    location: "Platform 2",
    status: "Offline",
  },
  {
    id: "CAM-003",
    name: "Main Entrance Camera",
    location: "Station Main Entrance",
    status: "Offline",
  },
  {
    id: "CAM-004",
    name: "Parking Camera",
    location: "Railway Parking Area",
    status: "Offline",
  },
  {
    id: "CAM-005",
    name: "Waiting Hall Camera",
    location: "Waiting Hall",
    status: "Offline",
  },
  {
    id: "CAM-006",
    name: "Ticket Counter Camera",
    location: "Ticket Counter",
    status: "Offline",
  },
];

function Cameras() {
  const [cameras, setCameras] = useState(initialCameras);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const updateStatus = (id, newStatus) => {
    setCameras((previous) =>
      previous.map((camera) =>
        camera.id === id
          ? { ...camera, status: newStatus }
          : camera
      )
    );
  };

  const filteredCameras = cameras.filter((camera) => {
    const matchesSearch =
      camera.name.toLowerCase().includes(search.toLowerCase()) ||
      camera.id.toLowerCase().includes(search.toLowerCase()) ||
      camera.location.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || camera.status === filter;

    return matchesSearch && matchesFilter;
  });

  const online = cameras.filter(
    (c) => c.status === "Online"
  ).length;

  const offline = cameras.filter(
    (c) => c.status === "Offline"
  ).length;

  const maintenance = cameras.filter(
    (c) => c.status === "Maintenance"
  ).length;

  return (
    <div className="page-container">
      <div className="top-header">
        <div>
          <h1>Station Camera Management</h1>
          <p>
            Manage railway station cameras and monitor their status
          </p>
        </div>

        <div className="admin-profile">ADMIN</div>
      </div>

      <div className="stats-container">
        <div className="stat-card">
          <h3>Total Station Cameras</h3>
          <h2>{cameras.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Online</h3>
          <h2>{online}</h2>
        </div>

        <div className="stat-card">
          <h3>Offline</h3>
          <h2>{offline}</h2>
        </div>

        <div className="stat-card">
          <h3>Maintenance</h3>
          <h2>{maintenance}</h2>
        </div>
      </div>

      <div className="incident-toolbar">
        <div className="search-box">
          <Search size={18} />

          <input
            placeholder="Search station camera..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="filter-box"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Cameras</option>
          <option value="Online">Online</option>
          <option value="Offline">Offline</option>
          <option value="Maintenance">Maintenance</option>
        </select>
      </div>

      <div className="camera-management-grid">
        {filteredCameras.map((camera) => (
          <div
            className="camera-management-card"
            key={camera.id}
          >
            <div className="camera-management-heading">
              <Camera size={22} />
              <span>{camera.id}</span>
            </div>

            <h3>{camera.name}</h3>

            <p>
              <MapPin size={15} /> {camera.location}
            </p>

            <div
              className={`camera-management-status ${camera.status.toLowerCase()}`}
            >
              {camera.status === "Online" && <Wifi size={16} />}
              {camera.status === "Offline" && <WifiOff size={16} />}
              {camera.status === "Maintenance" && <Wrench size={16} />}

              {camera.status}
            </div>

            <label>Update Camera Status</label>

            <select
              className="status-select"
              value={camera.status}
              onChange={(e) =>
                updateStatus(camera.id, e.target.value)
              }
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        ))}
      </div>

      {filteredCameras.length === 0 && (
        <p className="empty-state">
          No station cameras found.
        </p>
      )}

      <p className="panel-subtitle">
        Demo camera records for railway station locations.
        Actual CCTV feeds and camera connectivity are not integrated.
        Status changes are temporary and reset after refreshing.
      </p>
    </div>
  );
}

export default Cameras;
