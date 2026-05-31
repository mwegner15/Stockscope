"use client";

import Link from "next/link";
import { usePosts } from "@/hooks/use-forum";
import { formatDistanceToNow } from "date-fns";
import type { Post } from "@/types/forum";

export function ForumFeed({ cashtag }: { cashtag?: string }) {
  const { data: posts, isLoading } = usePosts(cashtag);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse bg-muted rounded-xl" />
        ))}
      </div>
    );
  }

  if (!posts?.length) {
    return (
      <p className="text-center text-muted-foreground py-12">
        No posts yet. Be the first to post!
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}

function PostCard({ post }: { post: Post }) {
  const content = renderContent(post.content);

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
          {post.profiles?.username?.[0]?.toUpperCase() ?? "?"}
        </div>
        <div>
          <p className="text-sm font-medium">{post.profiles?.username ?? "Anonymous"}</p>
          <p className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
          </p>
        </div>
      </div>

      <p className="text-sm leading-relaxed">{content}</p>

      {post.cashtags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {post.cashtags.map((tag) => (
            <Link
              key={tag}
              href={`/stock/${tag}/overview`}
              className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full hover:bg-primary/20 transition-colors font-mono"
            >
              ${tag}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function renderContent(text: string) {
  const parts = text.split(/(\$[A-Z]{1,5})/g);
  return parts.map((part, i) => {
    if (/^\$[A-Z]{1,5}$/.test(part)) {
      const ticker = part.slice(1);
      return (
        <Link
          key={i}
          href={`/stock/${ticker}/overview`}
          className="text-primary font-semibold hover:underline"
        >
          {part}
        </Link>
      );
    }
    return part;
  });
}
