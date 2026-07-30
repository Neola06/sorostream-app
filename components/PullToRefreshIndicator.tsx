"use client";
/**
 * PullToRefreshIndicator
 *
 * Renders the animated spinner / arrow that appears at the top of the page
 * while the user is pulling down. Driven by `pullDistance` and `isRefreshing`
 * props from the `usePullToRefresh` hook.
 */

interface PullToRefreshIndicatorProps {
  pullDistance: number;
  isPulling: boolean;
  isRefreshing: boolean;
  /** Threshold at which refresh triggers (px). Default: 80. */
  threshold?: number;
}

export default function PullToRefreshIndicator({
  pullDistance,
  isPulling,
  isRefreshing,
  threshold = 80,
}: PullToRefreshIndicatorProps) {
  if (!isPulling && !isRefreshing) return null;

  const progress = Math.min(pullDistance / threshold, 1);
  const rotation = progress * 180; // rotate arrow as user pulls
  const opacity = Math.min(pullDistance / 40, 1);

  return (
    <div
      aria-live="polite"
      aria-label={isRefreshing ? "Refreshing…" : "Pull to refresh"}
      className="fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none"
      style={{ transform: `translateY(${Math.min(pullDistance * 0.5, 48)}px)` }}
    >
      <div
        className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-full px-4 py-2 shadow-lg text-sm text-gray-300"
        style={{ opacity }}
      >
        {isRefreshing ? (
          /* Spinning loader */
          <svg
            className="animate-spin h-4 w-4 text-green-400"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
        ) : (
          /* Arrow that rotates as user pulls */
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
            className={`transition-colors ${
              progress >= 1 ? "text-green-400" : "text-gray-400"
            }`}
            style={{ transform: `rotate(${rotation}deg)` }}
            aria-hidden="true"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <polyline points="19 12 12 19 5 12" />
          </svg>
        )}
        <span className="text-xs">
          {isRefreshing
            ? "Refreshing…"
            : progress >= 1
            ? "Release to refresh"
            : "Pull to refresh"}
        </span>
      </div>
    </div>
  );
}
