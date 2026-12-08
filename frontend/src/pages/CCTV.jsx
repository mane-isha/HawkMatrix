
import React from "react";
import {
  Camera,
  Wifi,
  WifiOff,
  Wrench,
  Video,
  Train,
  ShieldCheck
} from "lucide-react";

const cameras = [
  {
    id: "CAM-001",
    name: "Platform Camera",
    location: "Platform 1 & 2",
    status: "Offline",
    time: "Not connected"
  },
  {
    id: "CAM-002",
    name: "Main Entrance Camera",
    location: "Station Main Entrance",
    status: "Offline",
    time: "Not connected"
  },
  {
    id: "CAM-003",
    name: "Railway Parking Camera",
    location: "Parking Area",
    status: "Offline",
    time: "Not connected"
  },
  {
    id: "CAM-004",
    name: "Waiting Hall Camera",
    location: "Waiting Hall",
    status: "Offline",
    time: "Not connected"
  },
  {
    id: "CAM-005",
    name: "Ticket Counter Camera",
    location: "Ticket Counter",
    status: "Offline",
    time: "Not connected"
  },
  {
    id: "CAM-006",
    name: "FOB Camera",
    location: "Foot Over Bridge",
    status: "Offline",
    time: "Not connected"
  }
];

function CCTV() {
  const online = cameras.filter(
    (camera) => camera.status === "Online"
  ).length;

  const offline = cameras.filter(
    (camera) => camera.status === "Offline"
  ).length;

  const maintenance = cameras.filter(
    (camera) => camera.status === "Maintenance"
  ).length;

  return (
    <div className="dashboard-content">

      {/* Page Header */}

      <header className="top-header">
        <div>
          <h1>Station CCTV Monitoring</h1>
          <p>
            Monitor railway station cameras and their connection status
          </p>
        </div>

        <span className="live-label">
          <Camera size={15} />
          STATION CAMERA MONITORING
        </span>
      </header>


      {/* Camera Statistics */}

      <div className="incident-summary">

        <div className="panel">
          <span>Total Station Cameras</span>
          <h2>{cameras.length}</h2>
        </div>

        <div className="panel">
          <span>Online</span>
          <h2>{online}</h2>
        </div>

        <div className="panel">
          <span>Offline</span>
          <h2>{offline}</h2>
        </div>

        <div className="panel">
          <span>Maintenance</span>
          <h2>{maintenance}</h2>
        </div>

      </div>


      {/* Camera Feed Preview */}

      <section className="panel incidents-panel">

        <div className="panel-heading">
          <div>
            <h2>Railway Station Camera Feeds</h2>

            <p className="panel-subtitle">
              Camera connection and monitoring overview
            </p>
          </div>

          <span className="live-label">
            DEMO MODE
          </span>
        </div>


        <div className="camera-grid">

          {cameras.map((camera) => (

            <div className="camera-card" key={camera.id}>

              {/* Preview Area */}

              <div className="camera-preview">

                <Video size={38} />

                <span>
                  {camera.status === "Online"
                    ? "LIVE FEED NOT CONNECTED"
                    : "CAMERA OFFLINE"}
                </span>

              </div>


              {/* Camera Information */}

              <div className="camera-card-info">

                <div>
                  <h3>{camera.name}</h3>

                  <p>
                    {camera.id} • {camera.location}
                  </p>
                </div>


                <span
                  className={`camera-badge ${camera.status.toLowerCase()}`}
                >

                  {camera.status === "Online" && (
                    <Wifi size={13} />
                  )}

                  {camera.status === "Offline" && (
                    <WifiOff size={13} />
                  )}

                  {camera.status === "Maintenance" && (
                    <Wrench size={13} />
                  )}

                  {camera.status}

                </span>

              </div>


              {/* Last Update */}

              <div className="camera-last-seen">

                <Camera size={13} />

                Last update: {camera.time}

              </div>

            </div>

          ))}

        </div>

      </section>


      {/* Monitoring Disclaimer */}

      <section className="panel">

        <h3>
          <ShieldCheck size={18} />
          Camera Monitoring Information
        </h3>

        <p className="panel-subtitle">
          These are sample railway station camera entries.
          Actual CCTV video feeds, camera connectivity and live
          monitoring require integration with supported camera
          hardware and the backend system.
        </p>

      </section>

    </div>
  );
}

export default CCTV;
