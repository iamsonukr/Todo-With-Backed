import { useEffect, useRef, useState } from "react";
import { BASE_URL } from "../api/client";

const POLL_MS = 10000;
const TIMEOUT_MS = 4000;

// status: "checking" | "connected" | "db-down" | "offline"
export default function useServerStatus() {
  const [status, setStatus] = useState("checking");
  const [lastChecked, setLastChecked] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
      let next = "offline";

      try {
        const res = await fetch(`${BASE_URL}/health`, { signal: controller.signal });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.database === "connected") next = "connected";
        else if (data.database === "disconnected") next = "db-down";
      } catch {
        next = "offline";
      } finally {
        clearTimeout(timeout);
      }

      if (!cancelled) {
        setStatus(next);
        setLastChecked(new Date());
        timer.current = setTimeout(check, POLL_MS);
      }
    };

    check();
    return () => {
      cancelled = true;
      clearTimeout(timer.current);
    };
  }, []);

  return { status, lastChecked };
}
