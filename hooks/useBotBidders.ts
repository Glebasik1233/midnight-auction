"use client";

import { useEffect, useRef } from "react";
import type { LiveLot } from "@/utils/bidLogic";
import { isLotActive } from "@/utils/bidLogic";

type UseBotBiddersOptions = {
  enabled: boolean;
  onBotBid: (lotId: string) => void;
};

export function useBotBidders(lots: LiveLot[], options: UseBotBiddersOptions) {
  const lotsRef = useRef(lots);
  const onBotBidRef = useRef(options.onBotBid);

  lotsRef.current = lots;
  onBotBidRef.current = options.onBotBid;

  useEffect(() => {
    if (!options.enabled) return;

    let timeoutId = 0;

    const scheduleNext = () => {
      const delay = 15_000 + Math.random() * 15_000;

      timeoutId = window.setTimeout(() => {
        const activeLots = lotsRef.current.filter((lot) => isLotActive(lot));

        if (activeLots.length > 0) {
          const randomLot =
            activeLots[Math.floor(Math.random() * activeLots.length)];
          onBotBidRef.current(randomLot.id);
        }

        scheduleNext();
      }, delay);
    };

    scheduleNext();

    return () => window.clearTimeout(timeoutId);
  }, [options.enabled]);
}
