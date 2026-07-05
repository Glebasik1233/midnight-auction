"use client";

import { AuctionScreen } from "@/components/AuctionScreen";
import { DevMoonToggle } from "@/components/DevMoonToggle";
import { LockedScreen } from "@/components/LockedScreen";
import { useAuctionState } from "@/hooks/useAuctionState";

export default function Home() {
  const { moonState, countdown, enableFullMoonDev } = useAuctionState();

  return (
    <main className="min-h-screen bg-[#050508] text-white">
      {moonState.isAuctionOpen ? (
        <AuctionScreen />
      ) : (
        <>
          <LockedScreen
            countdown={countdown}
            nextFullMoonAt={moonState.nextFullMoonAt}
          />
          <DevMoonToggle onEnableFullMoon={enableFullMoonDev} />
        </>
      )}
    </main>
  );
}
