export type AuctionLot = {
  id: string;
  title: string;
  author: string;
  imageUrl: string;
  imageAlt: string;
  currentBid: number;
  minIncrement: number;
  endsAt: Date;
};

const HOUR = 60 * 60 * 1000;

function lotEndIn(hoursFromNow: number): Date {
  return new Date(Date.now() + hoursFromNow * HOUR);
}

export const MOCK_LOTS: AuctionLot[] = [
  {
    id: "lot-01",
    title: "Cyber-Samurai Avatar #01",
    author: "@neonforge",
    imageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57ee6?w=800&q=80&auto=format&fit=crop",
    imageAlt: "Abstract neon samurai silhouette in purple and cyan",
    currentBid: 120,
    minIncrement: 5,
    endsAt: lotEndIn(2.5),
  },
  {
    id: "lot-02",
    title: "Neon District Glitch #07",
    author: "@pixelvoid",
    imageUrl:
      "https://images.unsplash.com/photo-1558591710-021b84a253d0?w=800&q=80&auto=format&fit=crop",
    imageAlt: "Neon-lit cyberpunk city alley at night",
    currentBid: 95,
    minIncrement: 5,
    endsAt: lotEndIn(4.25),
  },
  {
    id: "lot-03",
    title: "Midnight Phantom Blade",
    author: "@darkwave",
    imageUrl:
      "https://images.unsplash.com/photo-1620641788421-a7fb1dea5867?w=800&q=80&auto=format&fit=crop",
    imageAlt: "Futuristic blade glowing with electric blue light",
    currentBid: 340,
    minIncrement: 10,
    endsAt: lotEndIn(6),
  },
  {
    id: "lot-04",
    title: "Chrome Geisha Protocol",
    author: "@synthlab",
    imageUrl:
      "https://images.unsplash.com/photo-1605810235944-f6342eb141cf?w=800&q=80&auto=format&fit=crop",
    imageAlt: "Chrome geisha portrait with neon pink highlights",
    currentBid: 78,
    minIncrement: 5,
    endsAt: lotEndIn(3.75),
  },
  {
    id: "lot-05",
    title: "Void Runner Exo #12",
    author: "@cybermint",
    imageUrl:
      "https://images.unsplash.com/photo-1535378430236-91b3d3919fab?w=800&q=80&auto=format&fit=crop",
    imageAlt: "Cybernetic exosuit with glowing green accents",
    currentBid: 210,
    minIncrement: 10,
    endsAt: lotEndIn(5.5),
  },
  {
    id: "lot-06",
    title: "Lunar Circuit Mask",
    author: "@moonbyte",
    imageUrl:
      "https://images.unsplash.com/photo-1578776624752-d790080d9e9c?w=800&q=80&auto=format&fit=crop",
    imageAlt: "Digital mask with lunar circuit patterns",
    currentBid: 115,
    minIncrement: 5,
    endsAt: lotEndIn(1.75),
  },
];

export const INITIAL_BALANCE = 500;
