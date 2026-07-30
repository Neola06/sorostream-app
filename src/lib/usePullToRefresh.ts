/**
 * usePullToRefresh — detects a downward pull gesture on touch devices and
 * calls the provided `onRefresh` callback when the threshold is exceeded.
 *
 * Usage:
 *   const { isPulling, pullDistance, isRefreshing } = usePullToRefresh({
 *     onRefresh: async () => { await fetchData(); },
 *   });
 *
 * Notes:
 * - Only activates when the page is scrolled to the very top (scrollY === 0).
 * - Ignores horizontal swipes.
 * - Respects `disabled` flag (e.g. when content is still loading).
 */

import { useCallback, useEffect, useRef, useState } from "react";

const PULL_THRESHOLD = 80; // px of downward travel required to trigger refresh
const MAX_PULL_DISTANCE = 120; // px — clamp visual indicator travel

interface UsePullToRefreshOptions {
  /** Called when the user pulls past the threshold. Must return a Promise. */
  onRefresh: () => Promise<void>;
  /** When true the gesture is ignored (e.g. initial page load). */
  disabled?: boolean;
}

interface UsePullToRefreshResult {
  /** True while the user is pulling but hasn't released yet. */
  isPulling: boolean;
  /** Raw pull distance in px (0–MAX_PULL_DISTANCE), for driving the indicator. */
  pullDistance: number;
  /** True while the onRefresh promise is in-flight. */
  isRefreshing: boolean;
}

export function usePullToRefresh({
  onRefresh,
  disabled = false,
}: UsePullToRefreshOptions): UsePullToRefreshResult {
  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const startYRef = useRef<number | null>(null);
  const isRefreshingRef = useRef(false);

  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      if (disabled || isRefreshingRef.current) return;
      // Only activate at the very top of the page
      if (window.scrollY !== 0) return;
      startYRef.current = e.touches[0].clientY;
    },
    [disabled],
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (disabled || isRefreshingRef.current || startYRef.current === null)
        return;

      const currentY = e.touches[0].clientY;
      const deltaY = currentY - startYRef.current;

      // Ignore upward swipes or horizontal-dominant movements
      if (deltaY <= 0) {
        setIsPulling(false);
        setPullDistance(0);
        return;
      }

      // Prevent native browser pull-to-refresh while we handle the gesture
      if (window.scrollY === 0 && deltaY > 0) {
        e.preventDefault();
      }

      const clamped = Math.min(deltaY, MAX_PULL_DISTANCE);
      setIsPulling(true);
      setPullDistance(clamped);
    },
    [disabled],
  );

  const handleTouchEnd = useCallback(async () => {
    if (
      disabled ||
      isRefreshingRef.current ||
      startYRef.current === null ||
      !isPulling
    ) {
      startYRef.current = null;
      setIsPulling(false);
      setPullDistance(0);
      return;
    }

    const triggeredRefresh = pullDistance >= PULL_THRESHOLD;
    startYRef.current = null;
    setIsPulling(false);
    setPullDistance(0);

    if (triggeredRefresh) {
      isRefreshingRef.current = true;
      setIsRefreshing(true);
      try {
        await onRefresh();
      } finally {
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      }
    }
  }, [disabled, isPulling, pullDistance, onRefresh]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    // passive:false is required so we can call e.preventDefault()
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd);

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  return { isPulling, pullDistance, isRefreshing };
}
