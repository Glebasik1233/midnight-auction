"use client";

import Image from "next/image";
import { Clock, Gavel } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { LiveLot, PriceFlash } from "@/utils/bidLogic";
import { getMinBidAmount } from "@/utils/bidLogic";
import { formatCountdown } from "@/utils/moonLogic";
import { resumeAudioContext } from "@/utils/auctionSound";

type LotCardProps = {
  lot: LiveLot;
  balance: number;
  priceFlash: PriceFlash;
  showOutbidBanner: boolean;
  onBid: (lotId: string, amount: number) => boolean;
};

function formatLotTimer(ms: number): string {
  const { hours, minutes, seconds } = formatCountdown(ms);
  if (hours > 0) return `${hours}ч ${pad(minutes)}м`;
  return `${minutes}м ${pad(seconds)}с`;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function LotCard({
  lot,
  balance,
  priceFlash,
  showOutbidBanner,
  onBid,
}: LotCardProps) {
  const [bidInput, setBidInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(
    () => lot.endsAt.getTime() - Date.now(),
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(Math.max(0, lot.endsAt.getTime() - Date.now()));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [lot.endsAt]);

  const minBid = getMinBidAmount(lot.currentBid);
  const isExpired = timeLeft <= 0;

  const priceFlashClass =
    priceFlash === "user"
      ? "lot-card--flash-user"
      : priceFlash === "bot"
        ? "lot-card--flash-bot"
        : priceFlash === "outbid"
          ? "lot-card--flash-outbid"
          : "";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await resumeAudioContext();

    const amount = Number(bidInput);

    if (!Number.isFinite(amount) || amount < minBid) {
      setFeedback(`Минимум $${minBid} (+$5)`);
      return;
    }

    if (amount > balance) {
      setFeedback("Недостаточно средств");
      return;
    }

    const success = onBid(lot.id, amount);
    if (!success) {
      setFeedback("Ставка не принята");
      return;
    }

    setBidInput("");
    setFeedback("Ставка принята");
    window.setTimeout(() => setFeedback(null), 2000);
  };

  return (
    <article className={`lot-card group ${priceFlashClass}`}>
      <div className="lot-card__image-wrap">
        <Image
          src={lot.imageUrl}
          alt={lot.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="lot-card__image"
        />
        <div className="lot-card__image-overlay" />

        {showOutbidBanner && (
          <div className="lot-card__outbid-banner">Ставка перебита!</div>
        )}

        <div className="lot-card__timer">
          <Clock className="h-3.5 w-3.5" />
          <span className="font-mono text-xs">
            {isExpired ? "Завершён" : formatLotTimer(timeLeft)}
          </span>
        </div>
      </div>

      <div className="lot-card__body">
        <div className="mb-4">
          <h3 className="lot-card__title">{lot.title}</h3>
          <p className="lot-card__author">{lot.author}</p>
        </div>

        <div className="lot-card__bid-row">
          <span className="lot-card__bid-label">Текущая ставка</span>
          <span
            key={lot.currentBid}
            className={`lot-card__bid-value font-mono ${
              priceFlash === "user"
                ? "lot-card__bid-value--user"
                : priceFlash === "outbid"
                  ? "lot-card__bid-value--outbid"
                  : priceFlash === "bot"
                    ? "lot-card__bid-value--bot"
                    : ""
            }`}
          >
            ${lot.currentBid}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="lot-card__form">
          <input
            type="number"
            min={minBid}
            step={5}
            value={bidInput}
            onChange={(event) => setBidInput(event.target.value)}
            placeholder={`от $${minBid}`}
            disabled={isExpired}
            className="lot-card__input"
          />
          <button
            type="submit"
            disabled={isExpired}
            className="lot-card__bid-button group/bid"
          >
            <Gavel className="h-4 w-4 transition-transform group-hover/bid:rotate-12" />
            Сделать ставку
          </button>
        </form>

        {feedback && (
          <p className="lot-card__feedback font-mono text-xs">{feedback}</p>
        )}
      </div>
    </article>
  );
}
