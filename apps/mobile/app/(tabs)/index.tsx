import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { API_BASE } from "@/lib/config";
import type { StockQuote } from "@/types/stock";

const TRENDING = ["AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "TSLA", "JPM"];

interface SearchResult {
  symbol: string;
  name: string;
  exchangeShortName: string;
}

export default function SearchScreen() {
  const [query, setQuery] = useState("");

  const { data: searchResults, isFetching } = useQuery<SearchResult[]>({
    queryKey: ["search", query],
    queryFn: () =>
      fetch(`${API_BASE}/api/stock/search?q=${encodeURIComponent(query)}`).then(
        (r) => r.json()
      ),
    enabled: query.length > 1,
    staleTime: 10_000,
  });

  const { data: trending } = useQuery<StockQuote[]>({
    queryKey: ["trending"],
    queryFn: () =>
      fetch(`${API_BASE}/api/stock/batch?tickers=${TRENDING.join(",")}`).then(
        (r) => r.json()
      ),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });

  function goToStock(ticker: string) {
    router.push(`/stock/${ticker}`);
  }

  return (
    <View className="flex-1 bg-background px-4 pt-4">
      <View className="flex-row items-center bg-card border border-border rounded-xl px-3 mb-6">
        <Ionicons name="search" size={18} color="#9ca3af" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search stocks..."
          placeholderTextColor="#6b7280"
          autoCapitalize="characters"
          className="flex-1 h-12 ml-2 text-foreground text-base"
        />
        {isFetching && <ActivityIndicator size="small" color="#3b82f6" />}
      </View>

      {query.length > 1 && searchResults ? (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.symbol}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => goToStock(item.symbol)}
              className="flex-row items-center py-3 border-b border-border"
            >
              <Text className="font-mono font-bold text-primary w-20">{item.symbol}</Text>
              <Text className="flex-1 text-foreground text-sm" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-muted-foreground text-xs">{item.exchangeShortName}</Text>
            </TouchableOpacity>
          )}
        />
      ) : (
        <>
          <Text className="text-muted-foreground text-sm font-medium mb-3">Trending</Text>
          <FlatList
            data={trending ?? TRENDING.map((t) => ({ symbol: t } as StockQuote))}
            numColumns={2}
            keyExtractor={(item) => item.symbol}
            columnWrapperStyle={{ gap: 12 }}
            ItemSeparatorComponent={() => <View className="h-3" />}
            renderItem={({ item }) => {
              const positive = (item.changesPercentage ?? 0) >= 0;
              return (
                <TouchableOpacity
                  onPress={() => goToStock(item.symbol)}
                  className="flex-1 bg-card border border-border rounded-xl p-4"
                >
                  <Text className="font-mono font-bold text-base text-foreground">
                    {item.symbol}
                  </Text>
                  {item.price ? (
                    <>
                      <Text className="font-mono text-foreground mt-1">
                        ${item.price.toFixed(2)}
                      </Text>
                      <Text
                        className={`text-xs font-medium mt-0.5 ${
                          positive ? "text-green-500" : "text-red-500"
                        }`}
                      >
                        {positive ? "+" : ""}
                        {item.changesPercentage?.toFixed(2)}%
                      </Text>
                    </>
                  ) : (
                    <Text className="text-muted-foreground text-xs mt-1">—</Text>
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </>
      )}
    </View>
  );
}
