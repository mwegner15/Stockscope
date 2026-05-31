"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Overview", segment: "overview" },
  { label: "Filings & News", segment: "filings" },
  { label: "Comps", segment: "comps" },
];

export function StockTabs({ ticker }: { ticker: string }) {
  const pathname = usePathname();

  return (
    <div className="flex gap-1 border-b border-border">
      {TABS.map(({ label, segment }) => {
        const href = `/stock/${ticker}/${segment}`;
        const active = pathname === href;
        return (
          <Link
            key={segment}
            href={href}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px",
              active
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
