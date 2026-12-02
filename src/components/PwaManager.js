"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";

export default function PwaManager() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstall, setShowInstall] = useState(false);
  const [showNotifAsk, setShowNotifAsk] = useState(false);

  useEffect(() => {
    // 1. Service Worker रजिस्टर करें
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    // 2. चेक करें कि ऐप पहले से इंस्टॉल (Standalone) तो नहीं है
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    if (!isStandalone) {
      const handleBeforeInstall = (e) => {
        e.preventDefault();
        setDeferredPrompt(e);
        setShowInstall(true);
      };

      window.addEventListener("beforeinstallprompt", handleBeforeInstall);
      window.addEventListener("appinstalled", () => {
        setShowInstall(false);
        setDeferredPrompt(null);
      });

      return () => {
        window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      };
    } else {
      // 3. अगर ऐप इंस्टॉल है, तो नोटिफिकेशन परमिशन चेक करें
      if ("Notification" in window && Notification.permission === "default") {
        const timer = setTimeout(() => setShowNotifAsk(true), 1800);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowInstall(false);
    }
    setDeferredPrompt(null);
  };

  const handleAllowNotifications = async () => {
    setShowNotifAsk(false);
    if ("Notification" in window) {
      await Notification.requestPermission();
    }
  };

  if (showInstall) {
    return (
      <div className="pwa-banner">
        <div className="pwa-banner-info">
          <img src="/icons/icon-192.png" alt="PolyVolt" />
          <div>
            <h4>Install PolyVolt App</h4>
            <p>Fast, full-screen exam & quiz experience</p>
          </div>
        </div>
        <div className="pwa-actions">
          <button className="btn-primary" onClick={handleInstallClick}>
            Install
          </button>
          <button
            className="btn-close"
            onClick={() => setShowInstall(false)}
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      </div>
    );
  }

  if (showNotifAsk) {
    return (
      <div className="pwa-banner">
        <div className="pwa-banner-info">
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "rgba(255, 183, 3, 0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffb703",
            }}
          >
            <Bell size={20} />
          </div>
          <div>
            <h4>Exam & Result Alerts</h4>
            <p>Get notified when live exams start</p>
          </div>
        </div>
        <div className="pwa-actions">
          <button className="btn-primary" onClick={handleAllowNotifications}>
            Allow
          </button>
          <button
            className="btn-close"
            onClick={() => setShowNotifAsk(false)}
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      </div>
    );
  }

  return null;
}
