import { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { formatDistanceToNow } from "date-fns";
import { Ionicons } from "@expo/vector-icons";
import { API_BASE } from "@/lib/config";
import type { Post } from "@/types/forum";

export default function ForumScreen() {
  const [draft, setDraft] = useState("");
  const qc = useQueryClient();

  const { data: posts, isLoading } = useQuery<Post[]>({
    queryKey: ["posts", "all"],
    queryFn: () =>
      fetch(`${API_BASE}/api/forum/posts`).then((r) => r.json()),
    refetchInterval: 30_000,
  });

  const { mutate: submit, isPending } = useMutation({
    mutationFn: (content: string) =>
      fetch(`${API_BASE}/api/forum/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      }).then((r) => r.json()),
    onSuccess: () => {
      setDraft("");
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  const cashtags = [...new Set((draft.match(/\$([A-Z]{1,5})/gi) ?? []).map((t) => t.toUpperCase()))];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      {/* Compose box */}
      <View className="border-b border-border px-4 pt-4 pb-3">
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="What's happening? Use $TICKER..."
          placeholderTextColor="#6b7280"
          multiline
          autoCapitalize="none"
          className="text-foreground text-sm min-h-[60px]"
        />
        <View className="flex-row items-center justify-between mt-2">
          <View className="flex-row gap-2 flex-wrap">
            {cashtags.map((t) => (
              <Text key={t} className="text-xs text-primary font-mono bg-primary/10 px-2 py-0.5 rounded-full">
                {t}
              </Text>
            ))}
          </View>
          <TouchableOpacity
            onPress={() => draft.trim() && submit(draft)}
            disabled={!draft.trim() || isPending}
            className="bg-primary px-4 py-2 rounded-lg"
          >
            <Text className="text-white text-sm font-semibold">Post</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={posts ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => <PostCard post={item} />}
      />
    </KeyboardAvoidingView>
  );
}

function PostCard({ post }: { post: Post }) {
  const parts = post.content.split(/(\$[A-Z]{1,5})/g);

  return (
    <View className="bg-card border border-border rounded-xl p-4">
      <View className="flex-row items-center gap-2 mb-2">
        <View className="w-8 h-8 rounded-full bg-primary/20 items-center justify-center">
          <Text className="text-primary text-xs font-bold">
            {post.profiles?.username?.[0]?.toUpperCase() ?? "?"}
          </Text>
        </View>
        <View>
          <Text className="text-foreground text-sm font-medium">
            {post.profiles?.username ?? "Anonymous"}
          </Text>
          <Text className="text-muted-foreground text-xs">
            {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
          </Text>
        </View>
      </View>

      <Text className="text-foreground text-sm leading-relaxed">
        {parts.map((part, i) =>
          /^\$[A-Z]{1,5}$/.test(part) ? (
            <Text
              key={i}
              className="text-primary font-semibold"
              onPress={() => router.push(`/stock/${part.slice(1)}`)}
            >
              {part}
            </Text>
          ) : (
            <Text key={i}>{part}</Text>
          )
        )}
      </Text>

      {post.cashtags.length > 0 && (
        <View className="flex-row flex-wrap gap-1.5 mt-2">
          {post.cashtags.map((tag) => (
            <TouchableOpacity
              key={tag}
              onPress={() => router.push(`/stock/${tag}`)}
              className="bg-primary/10 px-2 py-0.5 rounded-full"
            >
              <Text className="text-primary text-xs font-mono">${tag}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}
