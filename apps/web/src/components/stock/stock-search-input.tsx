"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchResult {
  symbol: string;
  name: string;
  exchangeShortName: string;
}

export function StockSearchInput({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timerRef.current);
    if (!query.trim()) {
      setResults([]);
      return;
    }
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/stock/search?q=${encodeURIComponent(query)}`
        );
        const data = await res.json();
        setResults(data.slice(0, 8));
      } catch {}
    }, 300);
  }, [query]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(symbol: string) {
    setQuery("");
    setOpen(false);
    router.push(`/stock/${symbol}/overview`);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) handleSelect(query.trim().toUpperCase());
  }

  return (
    <div ref={containerRef} className="relative">
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={compact ? "Search stocks…" : "Search by ticker or company name…"}
            className={cn(
              "w-full bg-secondary border border-border rounded-lg pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary transition",
              compact ? "h-9 text-sm" : "h-12 text-base"
            )}
          />
        </div>
      </form>

      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-card border border-border rounded-lg shadow-xl z-50 overflow-hidden">
          {results.map((r) => (
            <button
              key={r.symbol}
              onClick={() => handleSelect(r.symbol)}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-accent text-left transition-colors"
            >
              <span className="font-mono font-semibold text-sm w-16 shrink-0 text-primary">
                {r.symbol}
              </span>
              <span className="text-sm text-muted-foreground truncate">{r.name}</span>
              <span className="text-xs text-muted-foreground ml-auto shrink-0">
                {r.exchangeShortName}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
