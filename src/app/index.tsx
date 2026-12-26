import { Alert, Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import * as BackgroundTask from "expo-background-task";
import * as TaskManager from "expo-task-manager";
import { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

const TASK_NAME = "sync-data-task";

async function syncData() {
  const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
    method: "GET",
  });

  const data = await response.json();
  console.log("Fetch: ", data.length, "items");

  return data.length;
}

TaskManager.defineTask(TASK_NAME, async () => {
  try {
    console.log("Background task started..");
    await syncData();

    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    console.log("Task Failed", error);

    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

const HomeScreen = () => {
  const theme = useTheme();
  const [registered, setRegistered] = useState(false);
  const [devResult, setDevResult] = useState<string | null>(null);

  useEffect(() => {
    checkStatus();
  }, []);

  async function checkStatus() {
    const isRegister = await TaskManager.isTaskRegisteredAsync(TASK_NAME);

    setRegistered(isRegister);
  }

  async function registerTask() {
    try {
      await BackgroundTask.registerTaskAsync(TASK_NAME, {
        minimumInterval: 15,
      });
      Alert.alert("Success", "Background task registered.");
      setRegistered(true);
    } catch (error) {
      console.log(error);
      Alert.alert("Error", (error as Error).message);
    }
  }

  async function testInDev() {
    try {
      const count = await syncData();
      setDevResult(
        `Synced ${count} items at ${new Date().toLocaleDateString()}`,
      );
      const triggered = await BackgroundTask.triggerTaskWorkerForTestingAsync();
      console.log("Native worker triggered: ", triggered);
    } catch (error) {
      setDevResult(`Failed: ${(error as Error).message}`);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <ThemedText type="subtitle" accessibilityRole="header">
            Background sync
          </ThemedText>
          <ThemedText themeColor="textSecondary">
            Fetches new data while the app is in the background.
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
          <View
            style={[
              styles.divider,
              { backgroundColor: theme.backgroundSelected },
            ]}
          />
          <View style={styles.row}>
            <ThemedText themeColor="textSecondary">Minimum interval</ThemedText>
            <ThemedText>15 min</ThemedText>
          </View>
        </ThemedView>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={registerTask}
            style={({ pressed }) => [
              styles.button,
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
          >
            <ThemedText style={styles.primaryLabel}>
              Register background task
            </ThemedText>
          </Pressable>
          {__DEV__ ? (
            <>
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
              {devResult ? (
                <ThemedText
                  type="small"
                  themeColor="textSecondary"
                  accessibilityLiveRegion="polite"
                  style={styles.devResult}
                >
                  {devResult}
                </ThemedText>
              ) : null}
            </>
          ) : null}
        </View>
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
    justifyContent: "center",
    gap: Spacing.five,
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset,
  },
  header: {
    gap: Spacing.one,
  },
  card: {
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  divider: {
    height: 1,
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
  actions: {
    gap: Spacing.three,
  },
  button: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  primaryButton: {
    backgroundColor: "#6E56CF",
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
    fontWeight: "600",
    textAlign: "center",
  },
  devResult: {
    textAlign: "center",
  },
});
