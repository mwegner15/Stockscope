"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, FileText, Newspaper } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "filings" | "news";

interface SECFiling {
  type: string;
  dateFiled: string;
  description?: string;
  url: string;
  finalLink: string;
}

interface PressRelease {
  symbol: string;
  publishedDate: string;
  title: string;
  text: string;
  url: string;
}

export function FilingsPanel({ ticker }: { ticker: string }) {
  const [tab, setTab] = useState<Tab>("filings");

  const { data: filings, isLoading: loadingFilings } = useQuery<SECFiling[]>({
    queryKey: ["filings", ticker],
    queryFn: async () => {
      const res = await fetch(`/api/stock/${ticker}/filings`);
      return res.json();
    },
    enabled: tab === "filings",
    staleTime: 5 * 60_000,
  });

  const { data: news, isLoading: loadingNews } = useQuery<PressRelease[]>({
    queryKey: ["press", ticker],
    queryFn: async () => {
      const res = await fetch(`/api/stock/${ticker}/press`);
      return res.json();
    },
    enabled: tab === "news",
    staleTime: 5 * 60_000,
  });

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="flex border-b border-border">
        {(["filings", "news"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors -mb-px",
              tab === t
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t === "filings" ? <FileText className="w-4 h-4" /> : <Newspaper className="w-4 h-4" />}
            {t === "filings" ? "SEC Filings" : "Press Releases"}
          </button>
        ))}
      </div>

      <div className="divide-y divide-border">
        {tab === "filings" && (
          <>
            <div className="px-6 py-3 bg-muted/20 flex justify-between text-xs text-muted-foreground font-medium">
              <span>Filing Type</span>
              <div className="flex gap-8">
                <span>Date Filed</span>
                <span>Link</span>
              </div>
            </div>
            {loadingFilings ? (
              <div className="p-6 space-y-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-8 animate-pulse bg-muted rounded" />
                ))}
              </div>
            ) : (
              (filings ?? []).map((f, i) => (
                <div key={i} className="flex items-center justify-between px-6 py-3 hover:bg-accent/20 transition-colors">
                  <div>
                    <span className="text-sm font-mono font-medium text-primary">{f.type}</span>
                    {f.description && (
                      <p className="text-xs text-muted-foreground mt-0.5">{f.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-8">
                    <span className="text-sm text-muted-foreground">{f.dateFiled}</span>
                    <a
                      href={f.finalLink ?? f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:text-primary/80 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))
            )}
          </>
        )}

        {tab === "news" && (
          <>
            {loadingNews ? (
              <div className="p-6 space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-20 animate-pulse bg-muted rounded" />
                ))}
              </div>
            ) : (
              (news ?? []).map((n, i) => (
                <a
                  key={i}
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col gap-1 px-6 py-4 hover:bg-accent/20 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm font-medium group-hover:text-primary transition-colors line-clamp-2">
                      {n.title}
                    </p>
                    <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(n.publishedDate).toLocaleDateString()}
                  </span>
                </a>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
}
