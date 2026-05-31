"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TrendingUp, Star, MessageSquare, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { StockSearchInput } from "@/components/stock/stock-search-input";

const navItems = [
  { href: "/watchlist", label: "Watchlist", icon: Star },
  { href: "/forum", label: "Forum", icon: MessageSquare },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
          <TrendingUp className="w-5 h-5 text-primary" />
          StockScope
        </Link>

        <div className="flex-1 max-w-sm">
          <StockSearchInput compact />
        </div>

        <div className="flex items-center gap-1 ml-auto">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                pathname.startsWith(href)
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
