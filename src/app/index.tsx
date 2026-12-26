import { Alert, FlatList, Pressable, StyleSheet, View } from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as BackgroundTask from "expo-background-task";
import * as TaskManager from "expo-task-manager";
import { useEffect, useState } from "react";
import { ThemedView } from "@/components/themed-view";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemedText } from "@/components/themed-text";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";



const PREFETCH_TASK = "prefetch-feed";
const CACHE_KEY = "cached-feed";

type Post = { id: number; title: string; body: string };

async function prefetchFeed(): Promise<Post[]> {
  const response = await fetch("https://jsonplaceholder.typicode.com/posts");

  const feed = await response.json();

  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(feed));

  console.log("Feed cached Successfully");

  return feed;
}

TaskManager.defineTask(PREFETCH_TASK, async () => {
  try {
    console.log("Background Fetch Started");

    await prefetchFeed();

    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    console.log(error);

    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

const HomeScreen = () => {
  const theme = useTheme();
  const [feed, setFeed] = useState<Post[]>([]);
  const [registered, setRegistered] = useState(false);
  const [devResult, setDevResult] = useState<string | null>(null);

  useEffect(() => {
    loadCachedFeed();
    checkTaskStatus();
  }, []);

  async function checkTaskStatus() {
    const status = await TaskManager.isTaskRegisteredAsync(PREFETCH_TASK);
    setRegistered(status);
  }

  async function loadCachedFeed() {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);

      if (cached) {
        setFeed(JSON.parse(cached));
      }
    } catch (error) {
      console.log(error);
    }
  }

  async function registerTask() {
    try {
      await BackgroundTask.registerTaskAsync(PREFETCH_TASK, {
        minimumInterval: 15,
      });

      Alert.alert("Success", "Background prefetch task registered");
      setRegistered(true);
    } catch (error) {
      Alert.alert("Error", (error as Error).message);
    }
  }

  async function unregisterTaskAsync() {
    try {
      await BackgroundTask.unregisterTaskAsync(PREFETCH_TASK);

      Alert.alert("Removed", "Background task removed");
      setRegistered(false);
    } catch (error) {
      Alert.alert("Error", (error as Error).message);
    }
  }

  async function testInDev() {
    try {
      const posts = await prefetchFeed();
      setFeed(posts);
      setDevResult(
        `Cached ${posts.length} posts at ${new Date().toLocaleTimeString()}`,
      );
      const triggered = await BackgroundTask.triggerTaskWorkerForTestingAsync();
      console.log("Native worker triggered: ", triggered);
    } catch (error) {
      setDevResult(`Failed: ${(error as Error).message}`);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
        <FlatList
          data={feed}
          keyExtractor={(post) => String(post.id)}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.header}>
              <View>
                <ThemedText type="subtitle" accessibilityRole="header">
                  Feed prefetch
                </ThemedText>
                <ThemedText themeColor="textSecondary">
                  Downloads posts in the background so they are ready when you
                  open the app.
                </ThemedText>
              </View>

              <ThemedView type="backgroundElement" style={styles.card}>
                <View style={styles.row}>
                  <ThemedText themeColor="textSecondary">Status</ThemedText>
                  <View style={styles.status}>
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: registered ? "#30A46C" : "#E5484D" },
                      ]}
                    />
                    <ThemedText>
                      {registered ? "Registered" : "Not registered"}
                    </ThemedText>
                  </View>
                </View>
                <View style={styles.row}>
                  <ThemedText themeColor="textSecondary">
                    Cached posts
                  </ThemedText>
                  <ThemedText>{feed.length}</ThemedText>
                </View>
              </ThemedView>

              <Pressable
                accessibilityRole="button"
                onPress={registered ? unregisterTaskAsync : registerTask}
                style={({ pressed }) => [
                  styles.button,
                  {
                    backgroundColor: registered
                      ? theme.backgroundElement
                      : "#6E56CF",
                  },
                  pressed && styles.pressed,
                ]}
              >
                <ThemedText
                  style={[styles.label, !registered && styles.primaryLabel]}
                >
                  {registered
                    ? "Remove background task"
                    : "Register background task"}
                </ThemedText>
              </Pressable>

              {__DEV__ ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={testInDev}
                  style={({ pressed }) => [
                    styles.button,
                    { backgroundColor: theme.backgroundElement },
                    pressed && styles.pressed,
                  ]}
                >
                  <ThemedText style={styles.label}>
                    Test task now (dev)
                  </ThemedText>
                </Pressable>
              ) : null}
              {devResult ? (
                <ThemedText
                  type="small"
                  themeColor="textSecondary"
                  accessibilityLiveRegion="polite"
                  style={styles.centered}
                >
                  {devResult}
                </ThemedText>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <ThemedText themeColor="textSecondary" style={styles.centered}>
              No cached posts yet. They will appear here after the task runs.
            </ThemedText>
          }
          renderItem={({ item }) => (
            <ThemedView type="backgroundElement" style={styles.post}>
              <ThemedText type="smallBold">{item.title}</ThemedText>
              <ThemedText
                type="small"
                themeColor="textSecondary"
                numberOfLines={2}
              >
                {item.body}
              </ThemedText>
            </ThemedView>
          )}
        />
      </SafeAreaView>
    </ThemedView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
  },
  list: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.five,
  },
  header: {
    gap: Spacing.three,
    paddingBottom: Spacing.three,
  },
  card: {
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: Spacing.three,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  button: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    fontWeight: "600",
    textAlign: "center",
  },
  primaryLabel: {
    color: "#ffffff",
  },
  centered: {
    textAlign: "center",
  },
  post: {
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.one,
  },
});
