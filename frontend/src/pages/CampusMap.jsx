
import React, { useState } from "react";
import {
  MapPin,
  AlertTriangle,
  CheckCircle,
  Navigation,
  Train,
  ShieldAlert
} from "lucide-react";

const incidents = [
  {
    id: 1,
    title: "Platform Crowd Congestion",
    location: "Platform 1",
    category: "Crowd Congestion",
    severity: "Critical",
    status: "Reported",
    marker: "yellow",
    x: 25,
    y: 30
  },
  {
    id: 2,
    title: "Suspicious Activity",
    location: "Main Entrance",
    category: "Security",
    severity: "High",
    status: "Under Review",
    marker: "red",
    x: 72,
    y: 24
  },
  {
    id: 3,
    title: "Restricted Area Access",
    location: "Foot Over Bridge",
    category: "Unauthorized Access",
    severity: "High",
    status: "In Progress",
    marker: "red",
    x: 48,
    y: 65
  },
  {
    id: 4,
    title: "Station Safety Issue",
    location: "Waiting Hall",
    category: "Station Safety",
    severity: "Resolved",
    status: "Resolved",
    marker: "green",
    x: 80,
    y: 75
  }
];

function CampusMap() {
  const [selectedIncident, setSelectedIncident] = useState(incidents[0]);
  const [filter, setFilter] = useState("All");

  const filteredIncidents = incidents.filter((incident) => {
    if (filter === "All") return true;
    return incident.marker === filter;
  });

  const criticalCount = incidents.filter(
    (incident) => incident.severity === "Critical"
  ).length;

  const highCount = incidents.filter(
    (incident) => incident.severity === "High"
  ).length;

  const resolvedCount = incidents.filter(
    (incident) => incident.marker === "green"
  ).length;

  return (
    <div className="page-container">

      {/* Page Header */}

      <div className="top-header">
        <div>
          <h1>Railway Station Map</h1>
          <p>
            Monitor railway station zones and reported security incidents
          </p>
        </div>

        <div className="admin-profile">
          <Train size={18} />
          RAILWAY MAP
        </div>
      </div>


      {/* Map Summary */}

      <div className="map-summary">

        <div className="map-stat">
          <AlertTriangle />

          <div>
            <h3>Critical</h3>
            <strong>{criticalCount}</strong>
          </div>
        </div>

        <div className="map-stat">
          <ShieldAlert />

          <div>
            <h3>High Risk</h3>
            <strong>{highCount}</strong>
          </div>
        </div>

        <div className="map-stat">
          <CheckCircle />

          <div>
            <h3>Resolved</h3>
            <strong>{resolvedCount}</strong>
          </div>
        </div>

      </div>


      {/* Map Layout */}

      <div className="map-layout">

        <div className="campus-map-card">

          <div className="map-card-heading">
            <h3>
              <Navigation size={19} />
              Railway Station Overview
            </h3>

            <span>DEMO MAP</span>
          </div>


          {/* Railway Station Demo Map */}

          <div className="campus-map">

            <div className="map-road road-one"></div>
            <div className="map-road road-two"></div>
            <div className="map-road road-three"></div>


            {/* Railway Station Zones */}

            <div className="campus-building building-one">
              PLATFORM 1 & 2
            </div>

            <div className="campus-building building-two">
              MAIN ENTRANCE
            </div>

            <div className="campus-building building-three">
              WAITING HALL
            </div>

            <div className="campus-building building-four">
              TICKET COUNTER
            </div>

            <div className="campus-building building-five">
              RAILWAY PARKING
            </div>


            {/* Additional Station Zone */}

            <div
              className="campus-building"
              style={{
                position: "absolute",
                left: "35%",
                top: "78%",
                width: "30%",
                fontSize: "10px",
                zIndex: 1
              }}
            >
              FOOT OVER BRIDGE
            </div>


            {/* Incident Markers */}

            {filteredIncidents.map((incident) => (

              <button
                key={incident.id}
                className={`map-marker ${incident.marker}`}
                style={{
                  left: `${incident.x}%`,
                  top: `${incident.y}%`
                }}
                title={incident.title}
                onClick={() => setSelectedIncident(incident)}
              >
                <MapPin size={25} fill="currentColor" />
              </button>

            ))}

          </div>


          {/* Map Legend */}

          <div className="map-legend">

            <span>
              <i className="legend-dot yellow"></i>
              Critical Incident
            </span>

            <span>
              <i className="legend-dot red"></i>
              High-risk Incident
            </span>

            <span>
              <i className="legend-dot green"></i>
              Resolved Incident
            </span>

          </div>


          <p className="map-disclaimer">
            Illustrative railway station layout. All zones and marker
            positions are demo locations, not actual station coordinates
            or live GPS data.
          </p>

        </div>


        {/* Incident Details */}

        <div className="map-details-card">

          <h3>Incident Details</h3>

          {selectedIncident ? (

            <>

              <span
                className={`incident-severity ${selectedIncident.marker}`}
              >
                {selectedIncident.severity}
              </span>

              <h2>{selectedIncident.title}</h2>

              <p>
                <MapPin size={16} />
                {selectedIncident.location}
              </p>


              <div className="map-detail-row">
                <span>Incident ID</span>

                <strong>
                  INC-{String(selectedIncident.id).padStart(3, "0")}
                </strong>
              </div>


              <div className="map-detail-row">
                <span>Category</span>

                <strong>{selectedIncident.category}</strong>
              </div>


              <div className="map-detail-row">
                <span>Status</span>

                <strong>{selectedIncident.status}</strong>
              </div>

            </>

          ) : (

            <p>Select a map marker to view incident details.</p>

          )}

        </div>

      </div>


      {/* Map Filters */}

      <div className="map-filter-section">

        <h3>Filter Map Markers</h3>

        <div className="map-filter-buttons">

          {["All", "yellow", "red", "green"].map((value) => (

            <button
              key={value}
              className={
                filter === value
                  ? "map-filter active"
                  : "map-filter"
              }
              onClick={() => setFilter(value)}
            >

              {value === "yellow"
                ? "Critical"
                : value === "red"
                ? "High Risk"
                : value === "green"
                ? "Resolved"
                : "All Incidents"}

            </button>

          ))}

        </div>

      </div>

    </div>
  );
}

export default CampusMap;
