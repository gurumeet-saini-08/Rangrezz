import { useEffect, useRef } from "react";

const ACTIVITY_UPDATE_INTERVAL = 10 * 1000;
const HEARTBEAT_INTERVAL = 25 * 1000;

/**
 * Keeps the backend session active while the student is reading modules or playing games.
 * Refreshes activity on mount, on user interaction (throttled every 10s), and via a 25s
 * visibility-aware heartbeat so 60s backend inactivity timeout does not log out active players.
 */
export function useSessionKeepAlive() {
  const lastActivityUpdateRef = useRef(0);

  useEffect(() => {
    const sendActivityUpdate = async (force = false) => {
      const now = Date.now();
      if (!force && now - lastActivityUpdateRef.current < ACTIVITY_UPDATE_INTERVAL) {
        return;
      }
      lastActivityUpdateRef.current = now;

      try {
        await fetch("/api/auth/activity", {
          method: "POST",
          credentials: "include",
        });
      } catch (error) {
        // Ignore transient network errors during gameplay
      }
    };

    sendActivityUpdate(true);

    const handleActivity = () => {
      sendActivityUpdate(false);
    };

    const events = [
      "click",
      "keydown",
      "mousemove",
      "scroll",
      "touchstart",
      "dragstart",
      "drop",
    ];
    events.forEach((evt) => {
      document.addEventListener(evt, handleActivity, { passive: true });
    });

    const heartbeatTimer = setInterval(() => {
      if (document.visibilityState === "visible") {
        sendActivityUpdate(true);
      }
    }, HEARTBEAT_INTERVAL);

    return () => {
      clearInterval(heartbeatTimer);
      events.forEach((evt) => {
        document.removeEventListener(evt, handleActivity);
      });
    };
  }, []);
}
