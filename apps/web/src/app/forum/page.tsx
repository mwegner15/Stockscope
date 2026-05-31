"use client";

import { ForumFeed } from "@/components/forum/forum-feed";
import { NewPostCard } from "@/components/forum/new-post-card";

export default function ForumPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <h1 className="text-2xl font-bold">Market Talk</h1>
      <NewPostCard />
      <ForumFeed />
    </div>
  );
}
