"use client";

/**
 * Offline fallback page — served by the service worker when a navigation
 * request fails because the device has no internet connection.
 *
 * The sw.js fetch handler returns caches.match("/offline") for failed
 * navigate requests when "/" is not available in the cache.
 */

import Link from "next/link";
import { useEffect, useState } from "react";

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    // Keep track of real-time online status so we can show a "back online" cue
    setIsOnline(navigator.onLine);

    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4"
    >
      <div className="max-w-sm w-full text-center space-y-6">
        {/* Icon */}
        <div aria-hidden="true">
          <svg
            width="80"
            height="80"
            viewBox="0 0 80 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="mx-auto"
          >
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="#1f2937"
              stroke="#374151"
              strokeWidth="2"
            />
            {/* WiFi arcs with a slash through them */}
            <path
              d="M22 38 Q40 22 58 38"
              stroke="#4b5563"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M27 44 Q40 32 53 44"
              stroke="#4b5563"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="40" cy="52" r="3" fill="#4b5563" />
            {/* Diagonal slash */}
            <path
              d="M24 24 L56 56"
              stroke="#ef4444"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">You&apos;re offline</h1>
          <p className="text-gray-400 text-sm leading-relaxed">
            SoroStream couldn&apos;t reach the network. Check your internet
            connection and try again.
          </p>
        </div>

        {/* Online status indicator */}
        <div
          role="status"
          aria-live="polite"
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
            isOnline
              ? "bg-green-900/50 text-green-400"
              : "bg-gray-800 text-gray-400"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isOnline ? "bg-green-400 animate-pulse" : "bg-gray-500"
            }`}
            aria-hidden="true"
          />
          {isOnline ? "Back online — you can retry" : "No internet connection"}
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-green-700 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900"
          >
            Try again
          </button>

          <Link
            href="/dashboard"
            className="w-full block text-center border border-gray-700 text-gray-300 py-3 px-4 rounded-lg font-medium hover:bg-gray-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900"
          >
            Go to dashboard
          </Link>
        </div>

        <p className="text-xs text-gray-600">
          Some features may be available from cache.
        </p>
      </div>
    </main>
  );
}
