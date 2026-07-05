"use client";

import { Moon, Wallet } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LotCard } from "@/components/LotCard";
import { useBotBidders } from "@/hooks/useBotBidders";
import { INITIAL_BALANCE, MOCK_LOTS } from "@/data/mockLots";
import {
  playBidSuccessSound,
  playBotBidSound,
  playOutbidSound,
  resumeAudioContext,
} from "@/utils/auctionSound";
import {
  createBotBidAmount,
  getMinBidAmount,
  isLotActive,
  toLiveLots,
  type LiveLot,
  type PriceFlash,
} from "@/utils/bidLogic";
import {
  formatRemainingHours,
  getMsUntilEndOfLocalDay,
} from "@/utils/moonLogic";

type LotEffects = {
  priceFlash: PriceFlash;
  showOutbidBanner: boolean;
};

const DEFAULT_EFFECTS: LotEffects = {
  priceFlash: null,
  showOutbidBanner: false,
};

export function AuctionDashboard() {
  const [now, setNow] = useState(() => new Date());
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [balanceFlash, setBalanceFlash] = useState<"up" | "down" | null>(null);
  const [lots, setLots] = useState<LiveLot[]>(() => toLiveLots(MOCK_LOTS));
  const [userStakes, setUserStakes] = useState<Record<string, number>>({});
  const [lotEffects, setLotEffects] = useState<Record<string, LotEffects>>({});

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const msUntilClose = useMemo(() => getMsUntilEndOfLocalDay(now), [now]);
  const closeLabel = formatRemainingHours(msUntilClose);

  const triggerLotEffect = useCallback(
    (lotId: string, effect: Partial<LotEffects>, duration = 900) => {
      setLotEffects((prev) => ({
        ...prev,
        [lotId]: { ...DEFAULT_EFFECTS, ...prev[lotId], ...effect },
      }));

      window.setTimeout(() => {
        setLotEffects((prev) => ({
          ...prev,
          [lotId]: {
            ...DEFAULT_EFFECTS,
            ...prev[lotId],
            priceFlash: null,
          },
        }));
      }, duration);
    },
    [],
  );

  const triggerOutbidBanner = useCallback((lotId: string) => {
    setLotEffects((prev) => ({
      ...prev,
      [lotId]: {
        ...DEFAULT_EFFECTS,
        ...prev[lotId],
        showOutbidBanner: true,
        priceFlash: "outbid",
      },
    }));

    window.setTimeout(() => {
      setLotEffects((prev) => ({
        ...prev,
        [lotId]: {
          ...DEFAULT_EFFECTS,
          ...prev[lotId],
          showOutbidBanner: false,
          priceFlash: null,
        },
      }));
    }, 1000);
  }, []);

  const flashBalance = useCallback((direction: "up" | "down") => {
    setBalanceFlash(direction);
    window.setTimeout(() => setBalanceFlash(null), 700);
  }, []);

  const handleUserBid = useCallback(
    (lotId: string, amount: number): boolean => {
      const lot = lots.find((item) => item.id === lotId);
      if (!lot || !isLotActive(lot)) return false;

      const minBid = getMinBidAmount(lot.currentBid);
      if (amount < minBid) return false;

      const previousStake = userStakes[lotId] ?? 0;
      const additionalRequired = amount - previousStake;
      if (additionalRequired > balance) return false;

      setBalance((prev) => prev - additionalRequired);
      flashBalance("down");

      setUserStakes((prev) => ({ ...prev, [lotId]: amount }));
      setLots((prev) =>
        prev.map((item) =>
          item.id === lotId
            ? { ...item, currentBid: amount, lastBidder: "user" }
            : item,
        ),
      );

      triggerLotEffect(lotId, { priceFlash: "user" });
      void resumeAudioContext().then(() => playBidSuccessSound());

      return true;
    },
    [balance, flashBalance, lots, triggerLotEffect, userStakes],
  );

  const handleBotBid = useCallback(
    (lotId: string) => {
      const lot = lots.find((item) => item.id === lotId);
      if (!lot || !isLotActive(lot)) return;

      const newBid = createBotBidAmount(lot.currentBid);
      const userWasWinning = lot.lastBidder === "user";
      const stake = userStakes[lotId] ?? 0;

      if (userWasWinning) {
        if (stake > 0) {
          setBalance((current) => current + stake);
          flashBalance("up");
        }
        setUserStakes((current) => ({ ...current, [lotId]: 0 }));
        triggerOutbidBanner(lotId);
        void resumeAudioContext().then(() => playOutbidSound());
      } else {
        triggerLotEffect(lotId, { priceFlash: "bot" });
        void resumeAudioContext().then(() => playBotBidSound());
      }

      setLots((prev) =>
        prev.map((item) =>
          item.id === lotId
            ? { ...item, currentBid: newBid, lastBidder: "bot" }
            : item,
        ),
      );
    },
    [flashBalance, lots, triggerLotEffect, triggerOutbidBanner, userStakes],
  );

  useBotBidders(lots, {
    enabled: true,
    onBotBid: handleBotBid,
  });

  return (
    <div className="auction-dashboard relative min-h-screen">
      <div className="auction-dashboard__bg pointer-events-none absolute inset-0" />
      <div className="auction-dashboard__grid pointer-events-none absolute inset-0" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-8 sm:px-8 sm:py-10">
        <header className="auction-header mb-10">
          <div className="auction-header__top">
            <div>
              <p className="auction-header__eyebrow font-mono">Midnight Auction</p>
              <h1 className="auction-header__title">MIDNIGHT AUCTION</h1>
            </div>

            <div className="auction-header__balance">
              <Wallet className="h-4 w-4 text-white/40" />
              <span className="font-mono text-sm text-white/50">Баланс</span>
              <span
                className={`auction-header__balance-value font-mono ${
                  balanceFlash === "up"
                    ? "auction-header__balance-value--up"
                    : balanceFlash === "down"
                      ? "auction-header__balance-value--down"
                      : ""
                }`}
              >
                ${balance}
              </span>
            </div>
          </div>

          <div className="auction-header__status">
            <Moon className="h-4 w-4 text-emerald-300/80" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-200/90 sm:text-sm">
              ЛУНА ПОЛНАЯ: ДО ЗАКРЫТИЯ ОСТАЛОСЬ {closeLabel}
            </span>
          </div>
        </header>

        <section className="lot-grid">
          {lots.map((lot) => {
            const effects = lotEffects[lot.id] ?? DEFAULT_EFFECTS;

            return (
              <LotCard
                key={lot.id}
                lot={lot}
                balance={balance}
                priceFlash={effects.priceFlash}
                showOutbidBanner={effects.showOutbidBanner}
                onBid={handleUserBid}
              />
            );
          })}
        </section>
      </div>
    </div>
  );
}
