
import React, { useState } from "react";
import { Search, Filter, AlertTriangle } from "lucide-react";

const initialIncidents = [
  {
    id: "INC-001",
    type: "Platform Crowd Congestion",
    location: "Platform 1",
    severity: "High",
    status: "under_review",
    time: "10:30 AM",
  },
  {
    id: "INC-002",
    type: "Crowd Congestion",
    location: "Waiting Hall",
    severity: "Medium",
    status: "reported",
    time: "10:15 AM",
  },
  {
    id: "INC-003",
    type: "Restricted Area Access",
    location: "Railway Staff Area",
    severity: "Critical",
    status: "confirmed",
    time: "09:45 AM",
  },
  {
    id: "INC-004",
    type: "Unusual Movement",
    location: "Foot Over Bridge",
    severity: "Low",
    status: "resolved",
    time: "09:20 AM",
  },
];

function Incidents() {
  const [incidents, setIncidents] = useState(initialIncidents);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const updateStatus = (id, newStatus) => {
    setIncidents((previous) =>
      previous.map((incident) =>
        incident.id === id
          ? { ...incident, status: newStatus }
          : incident
      )
    );
  };

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.id.toLowerCase().includes(search.toLowerCase()) ||
      incident.type.toLowerCase().includes(search.toLowerCase()) ||
      incident.location.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || incident.severity === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="dashboard-content">
      <header className="top-header">
        <div>
          <h1>Incident Management</h1>
          <p>
            Monitor and manage railway station security incidents
          </p>
        </div>
      </header>

      <div className="incident-summary">
        <div className="panel">
          <span>Total Railway Incidents</span>
          <h2>{incidents.length}</h2>
        </div>

        <div className="panel">
          <span>Under Review</span>
          <h2>
            {incidents.filter((i) => i.status === "under_review").length}
          </h2>
        </div>

        <div className="panel">
          <span>Confirmed</span>
          <h2>
            {incidents.filter((i) => i.status === "confirmed").length}
          </h2>
        </div>

        <div className="panel">
          <span>Resolved</span>
          <h2>
            {incidents.filter((i) => i.status === "resolved").length}
          </h2>
        </div>
      </div>

      <section className="panel incidents-panel">
        <div className="incident-toolbar">
          <div>
            <h2>
              <AlertTriangle size={19} /> Railway Security Incidents
            </h2>
            <p className="panel-subtitle">
              Search, filter and update railway incident status
            </p>
          </div>

          <div className="incident-controls">
            <div className="search-box">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search incidents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="filter-box">
              <Filter size={16} />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All Severity</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Incident ID</th>
                <th>Incident Type</th>
                <th>Station Location</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Time</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredIncidents.map((incident) => (
                <tr key={incident.id}>
                  <td>{incident.id}</td>
                  <td>{incident.type}</td>
                  <td>{incident.location}</td>

                  <td>
                    <span
                      className={`severity-tag ${incident.severity.toLowerCase()}`}
                    >
                      {incident.severity}
                    </span>
                  </td>

                  <td>
                    <span className="status-tag">
                      {incident.status.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td>{incident.time}</td>

                  <td>
                    <select
                      className="status-select"
                      value={incident.status}
                      onChange={(e) =>
                        updateStatus(incident.id, e.target.value)
                      }
                    >
                      <option value="detected">Detected</option>
                      <option value="reported">Reported</option>
                      <option value="under_review">Under Review</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="assigned">Assigned</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                      <option value="false_positive">False Positive</option>
                    </select>
                  </td>
                </tr>
              ))}

              {filteredIncidents.length === 0 && (
                <tr>
                  <td colSpan="7">No incidents found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="panel-subtitle">
          Demo data: These incidents are illustrative examples, not live
          railway station reports.
        </p>
      </section>
    </div>
  );
}

export default Incidents;
