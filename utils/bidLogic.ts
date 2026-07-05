export const MIN_BID_INCREMENT = 5;

export type Bidder = "user" | "bot";

export type LiveLot = {
  id: string;
  title: string;
  author: string;
  imageUrl: string;
  imageAlt: string;
  currentBid: number;
  endsAt: Date;
  lastBidder: Bidder;
};

export type PriceFlash = "user" | "bot" | "outbid" | null;

export function getMinBidAmount(currentBid: number): number {
  return currentBid + MIN_BID_INCREMENT;
}

export function isLotActive(lot: LiveLot, now = Date.now()): boolean {
  return lot.endsAt.getTime() > now;
}

export function createBotBidAmount(currentBid: number): number {
  const extra = MIN_BID_INCREMENT + Math.floor(Math.random() * 11);
  return currentBid + extra;
}

export function toLiveLots(
  lots: Array<{
    id: string;
    title: string;
    author: string;
    imageUrl: string;
    imageAlt: string;
    currentBid: number;
    endsAt: Date;
  }>,
): LiveLot[] {
  return lots.map((lot) => ({
    ...lot,
    lastBidder: "bot" as const,
  }));
}
