"use client";
/**
 * StreamHealthIndicator
 *
 * Displays a live health pill + summary card for a stream, showing:
 *   - Health status badge (Active / Expiring Soon / Expired / Paused / Cancelled)
 *   - Time remaining until stream ends
 *   - Current flow rate
 *   - A qualitative "on track" signal (whether the stream is still flowing)
 *
 * Uses getStreamHealth() from src/lib/streamHealth.ts for the status label
 * and updates the "time remaining" display every second via setInterval.
 */

import { useEffect, useState } from "react";
import {
  getStreamHealth,
  HEALTH_BADGE_CLASSES,
  type StreamHealthStatus,
  type HealthStreamInput,
} from "@/src/lib/streamHealth";

interface StreamHealthIndicatorProps {
  stream: HealthStreamInput & {
    flowRate: number; // stroops/second
    deposit: number;  // stroops total
  };
}

/** Format a duration in seconds into a human-readable string. */
function formatDuration(seconds: number): string {
  if (seconds <= 0) return "Ended";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (d > 0) return `${d}d ${h}h remaining`;
  if (h > 0) return `${h}h ${m}m remaining`;
  if (m > 0) return `${m}m ${s}s remaining`;
  return `${s}s remaining`;
}

/** Status-specific icon. */
function HealthIcon({ status }: { status: StreamHealthStatus }) {
  switch (status) {
    case "Active":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "Expiring Soon":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      );
    case "Expired":
    case "Cancelled":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      );
    case "Paused":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="6" y="4" width="4" height="16" />
          <rect x="14" y="4" width="4" height="16" />
        </svg>
      );
  }
}

export default function StreamHealthIndicator({
  stream,
}: StreamHealthIndicatorProps) {
  const [now, setNow] = useState(() => Date.now());

  // Tick every second to keep "time remaining" live
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(id);
  }, []);

  const health = getStreamHealth(stream, now);
  const badgeClass = HEALTH_BADGE_CLASSES[health];

  const endMs = new Date(stream.endTime).getTime();
  const secondsRemaining = Math.max(0, Math.floor((endMs - now) / 1_000));

  // Flow rate: stroops → XLM/sec
  const flowXlmPerSec = stream.flowRate / 10_000_000;
  // Per-minute is more readable for slow streams
  const flowXlmPerMin = flowXlmPerSec * 60;

  const isFlowing = health === "Active";

  return (
    <section
      aria-label="Stream health"
      className="rounded-xl border border-gray-700 bg-gray-800/60 p-4 space-y-3"
    >
      {/* Header row */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-gray-300">Stream Health</h2>
        {/* Health badge */}
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${badgeClass}`}
          aria-label={`Health status: ${health}`}
        >
          <HealthIcon status={health} />
          {health}
        </span>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-3 gap-3 text-xs">
        {/* Time remaining */}
        <div className="bg-gray-900/60 rounded-lg p-3 space-y-1">
          <p className="text-gray-500 uppercase tracking-wide text-[10px]">
            Time left
          </p>
          <p
            className={`font-mono font-medium ${
              health === "Expiring Soon"
                ? "text-yellow-400"
                : health === "Expired" || health === "Cancelled"
                ? "text-gray-500"
                : "text-white"
            }`}
          >
            {health === "Expired" || health === "Cancelled"
              ? "—"
              : formatDuration(secondsRemaining)}
          </p>
        </div>

        {/* Flow rate */}
        <div className="bg-gray-900/60 rounded-lg p-3 space-y-1">
          <p className="text-gray-500 uppercase tracking-wide text-[10px]">
            Flow rate
          </p>
          <p
            className={`font-mono font-medium ${
              isFlowing ? "text-green-400" : "text-gray-500"
            }`}
          >
            {isFlowing
              ? flowXlmPerMin >= 0.001
                ? `${flowXlmPerMin.toFixed(4)} XLM/min`
                : `${flowXlmPerSec.toFixed(6)} XLM/s`
              : "—"}
          </p>
        </div>

        {/* On track signal */}
        <div className="bg-gray-900/60 rounded-lg p-3 space-y-1">
          <p className="text-gray-500 uppercase tracking-wide text-[10px]">
            On track
          </p>
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isFlowing
                  ? "bg-green-400 animate-pulse"
                  : health === "Expiring Soon"
                  ? "bg-yellow-400"
                  : "bg-gray-600"
              }`}
              aria-hidden="true"
            />
            <p
              className={`font-medium ${
                isFlowing
                  ? "text-green-400"
                  : health === "Expiring Soon"
                  ? "text-yellow-400"
                  : "text-gray-500"
              }`}
            >
              {isFlowing
                ? "Yes"
                : health === "Expiring Soon"
                ? "Soon"
                : "No"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
