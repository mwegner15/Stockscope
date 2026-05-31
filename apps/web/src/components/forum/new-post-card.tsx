"use client";

import { useState } from "react";
import { useCreatePost } from "@/hooks/use-forum";
import { Send } from "lucide-react";

export function NewPostCard() {
  const [content, setContent] = useState("");
  const { mutate, isPending } = useCreatePost();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || isPending) return;
    mutate(content, {
      onSuccess: () => setContent(""),
    });
  }

  const cashtags = content.match(/\$([A-Z]{1,5})/gi) ?? [];

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-card border border-border rounded-xl p-4 space-y-3"
    >
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's happening in the market? Use $TICKER cashtags..."
        rows={3}
        className="w-full bg-transparent text-sm resize-none outline-none placeholder:text-muted-foreground"
      />

      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {Array.from(new Set(cashtags.map((t) => t.toUpperCase()))).map((tag) => (
            <span
              key={tag}
              className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-mono"
            >
              {tag}
            </span>
          ))}
        </div>
        <button
          type="submit"
          disabled={!content.trim() || isPending}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 transition-opacity hover:opacity-90"
        >
          <Send className="w-3.5 h-3.5" />
          Post
        </button>
      </div>
    </form>
  );
}
