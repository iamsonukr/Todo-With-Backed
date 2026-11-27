import useServerStatus from "../hooks/useServerStatus";

const LABELS = {
  checking: "Checking server…",
  connected: "Server connected",
  "db-down": "Server up, database disconnected",
  offline: "Server unreachable",
};

export default function ServerStatus() {
  const { status, lastChecked } = useServerStatus();

  return (
    <div
      className={`server-status ${status}`}
      role="status"
      aria-live="polite"
      title={lastChecked ? `Last checked ${lastChecked.toLocaleTimeString()}` : ""}
    >
      <span className="dot" aria-hidden="true" />
      {LABELS[status]}
    </div>
  );
}
