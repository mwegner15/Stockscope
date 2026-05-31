import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import "../global.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#0a0e1a" },
          headerTintColor: "#f9fafb",
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: "#0a0e1a" },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="stock/[ticker]"
          options={({ route }) => ({
            title: (route.params as { ticker: string }).ticker.toUpperCase(),
          })}
        />
      </Stack>
    </QueryClientProvider>
  );
}
