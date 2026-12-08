
import React, { useState } from "react";
import {
  ShieldAlert,
  Activity,
  Search,
  Train,
  Users,
  Eye
} from "lucide-react";

const initialRisks = [
  {
    id: "RSK-001",
    event: "Platform Crowd Congestion",
    location: "Platform 1",
    level: "High",
    score: 85,
    status: "Pending Review",
    time: "10:30 AM"
  },
  {
    id: "RSK-002",
    event: "Crowd Density Monitoring",
    location: "Waiting Hall",
    level: "Medium",
    score: 60,
    status: "Reviewed",
    time: "10:15 AM"
  },
  {
    id: "RSK-003",
    event: "Restricted Area Access",
    location: "Railway Staff Area",
    level: "Critical",
    score: 96,
    status: "Pending Review",
    time: "09:45 AM"
  },
  {
    id: "RSK-004",
    event: "Unusual Movement",
    location: "Foot Over Bridge",
    level: "Low",
    score: 25,
    status: "Reviewed",
    time: "09:20 AM"
  },
  {
    id: "RSK-005",
    event: "Suspicious Activity",
    location: "Main Entrance",
    level: "High",
    score: 82,
    status: "Pending Review",
    time: "09:05 AM"
  }
];

function Risk() {
  const [risks, setRisks] = useState(initialRisks);
  const [search, setSearch] = useState("");

  const updateReview = (id) => {
    setRisks((previous) =>
      previous.map((risk) =>
        risk.id === id
          ? { ...risk, status: "Reviewed" }
          : risk
      )
    );
  };

  const filteredRisks = risks.filter(
    (risk) =>
      risk.id.toLowerCase().includes(search.toLowerCase()) ||
      risk.event.toLowerCase().includes(search.toLowerCase()) ||
      risk.location.toLowerCase().includes(search.toLowerCase())
  );

  const countLevel = (level) =>
    risks.filter((risk) => risk.level === level).length;

  return (
    <div className="dashboard-content">

      {/* Page Header */}

      <header className="top-header">
        <div>
          <h1>Crowd & Risk Monitoring</h1>

          <p>
            Monitor railway station crowd conditions and security risk events
          </p>
        </div>

        <span className="live-label">
          <Activity size={15} />
          RISK MONITORING
        </span>
      </header>


      {/* Risk Summary */}

      <div className="incident-summary">

        <div className="panel">
          <span>Sample Risk Events</span>
          <h2>{risks.length}</h2>
        </div>

        <div className="panel">
          <span>Low Risk</span>
          <h2>{countLevel("Low")}</h2>
        </div>

        <div className="panel">
          <span>Medium Risk</span>
          <h2>{countLevel("Medium")}</h2>
        </div>

        <div className="panel">
          <span>High / Critical</span>
          <h2>
            {countLevel("High") + countLevel("Critical")}
          </h2>
        </div>

      </div>


      {/* Risk Assessment Table */}

      <section className="panel incidents-panel">

        <div className="incident-toolbar">

          <div>
            <h2>
              <ShieldAlert size={19} />
              Railway Security Risk Assessments
            </h2>

            <p className="panel-subtitle">
              Review sample railway security events and risk levels
            </p>
          </div>


          {/* Search */}

          <div className="search-box">

            <Search size={17} />

            <input
              type="text"
              placeholder="Search railway risks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

        </div>


        {/* Risk Table */}

        <div className="table-wrapper">

          <table>

            <thead>
              <tr>
                <th>Assessment ID</th>
                <th>Detection Event</th>
                <th>Station Location</th>
                <th>Risk Level</th>
                <th>Risk Score</th>
                <th>Review Status</th>
                <th>Time</th>
                <th>Action</th>
              </tr>
            </thead>


            <tbody>

              {filteredRisks.map((risk) => (

                <tr key={risk.id}>

                  <td>{risk.id}</td>

                  <td>{risk.event}</td>

                  <td>{risk.location}</td>

                  <td>
                    <span
                      className={`severity-tag ${risk.level.toLowerCase()}`}
                    >
                      {risk.level}
                    </span>
                  </td>

                  <td>{risk.score}/100</td>

                  <td>
                    <span className="status-tag">
                      {risk.status}
                    </span>
                  </td>

                  <td>{risk.time}</td>

                  <td>

                    {risk.status === "Pending Review" ? (

                      <button
                        className="alert-action"
                        onClick={() => updateReview(risk.id)}
                      >
                        Mark Reviewed
                      </button>

                    ) : (

                      <span className="resolved-label">
                        <Activity size={14} />
                        Reviewed
                      </span>

                    )}

                  </td>

                </tr>

              ))}


              {filteredRisks.length === 0 && (

                <tr>
                  <td colSpan="8">
                    No railway risk events found.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </section>


      {/* Monitoring Information */}

      <section className="panel">

        <h3>
          <Eye size={18} />
          Risk Monitoring Information
        </h3>

        <p className="panel-subtitle">
          These are illustrative sample risk events for the railway
          station dashboard. Actual AI-based crowd detection,
          suspicious activity recognition and risk scoring require
          integration with a trained AI model and connected camera feeds.
        </p>

      </section>

    </div>
  );
}

export default Risk;
