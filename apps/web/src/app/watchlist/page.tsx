"use client";

import { WatchlistGrid } from "@/components/watchlist/watchlist-grid";

export default function WatchlistPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">My Watchlist</h1>
      <WatchlistGrid />
    </div>
  );
}
