"use client";

import { useEffect, useState } from "react";

function lisbonTime() {
  try {
    return new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/Lisbon", hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

/** Current time in Portugal (Europe/Lisbon). Renders nothing on the server. */
export function LiveClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(lisbonTime());
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{time}</span>;
}
