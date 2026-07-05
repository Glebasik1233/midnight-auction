"use client";

import { useEffect, useMemo, useState } from "react";
import {
  formatCountdown,
  getMoonState,
  type MoonState,
} from "@/utils/moonLogic";

type DevOverride = boolean | null;

export function useAuctionState() {
  const [now, setNow] = useState(() => new Date());
  const [devOverride, setDevOverride] = useState<DevOverride>(null);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const moonState: MoonState = useMemo(
    () => getMoonState(now, devOverride),
    [now, devOverride],
  );

  const countdown = useMemo(
    () => formatCountdown(moonState.msUntilAuctionOpens),
    [moonState.msUntilAuctionOpens],
  );

  const enableFullMoonDev = () => {
    setDevOverride(true);
  };

  const devOverrideLabel =
    devOverride === null
      ? "auto"
      : devOverride
        ? "full moon"
        : "locked";

  return {
    now,
    moonState,
    countdown,
    devOverride,
    devOverrideLabel,
    enableFullMoonDev,
    setDevOverride,
  };
}
