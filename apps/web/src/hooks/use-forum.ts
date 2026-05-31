"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Post } from "@/types/forum";

export function usePosts(cashtag?: string) {
  const url = cashtag
    ? `/api/forum/posts?cashtag=${cashtag}`
    : "/api/forum/posts";
  return useQuery<Post[]>({
    queryKey: ["posts", cashtag ?? "all"],
    queryFn: () => fetch(url).then((r) => r.json()),
    refetchInterval: 30_000,
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) =>
      fetch("/api/forum/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      }).then((r) => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}
