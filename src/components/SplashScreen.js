"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("polyvolt_splash_done")) {
      setVisible(false);
      return;
    }

    const fadeTimer = setTimeout(() => setFadeOut(true), 850);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("polyvolt_splash_done", "1");
    }, 1250);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`splash-overlay ${fadeOut ? "hide" : ""}`}>
      <img
        src="/icons/icon-512.png"
        alt="PolyVolt"
        className="splash-logo"
      />
      <div className="splash-loader">
        <div className="splash-loader-bar" />
      </div>
    </div>
  );
}
