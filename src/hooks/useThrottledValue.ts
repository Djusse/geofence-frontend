"use client";

import { useEffect, useState } from "react";

/** Throttle rapid updates (e.g. real-time chart data) — Requirements 22.3 */
export function useThrottledValue<T>(value: T, delayMs = 300): T {
  const [throttled, setThrottled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setThrottled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return throttled;
}
