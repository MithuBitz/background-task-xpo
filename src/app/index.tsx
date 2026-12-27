import { InfoRow } from "@/components/info-row";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import * as Linking from "expo-linking";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SelfLinkDemo() {
  // 1) BUILD a deep link into this app
  // -> expobackgroundanddeeplink://details/42?ref=notes
  const url = Linking.createURL("details/42", {
    queryParams: { ref: "notes" },
  });
  // 2) PARSE any incoming URL into pieces
  const parsed = Linking.parse(url);
  // parsed.scheme -> "expobackgroundanddeeplink"
  // parsed.path -> "details/42"
  // parsed.queryParams -> { ref: "notes" }
  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <View>
            <ThemedText type="subtitle" accessibilityRole="header">
              Deep link
            </ThemedText>
            <ThemedText themeColor="textSecondary">
              A link that opens a screen inside this app.
            </ThemedText>
          </View>

          <ThemedView type="backgroundElement" style={styles.card}>
            <View style={styles.link}>
              <ThemedText type="small" themeColor="textSecondary">
                Built link
              </ThemedText>
              <ThemedText type="code" style={styles.url} selectable>
                {url}
              </ThemedText>
            </View>
            <ThemedView type="backgroundSelected" style={styles.divider} />
            <InfoRow label="Path" value={parsed.path ?? "-"} />
            <ThemedView type="backgroundSelected" style={styles.divider} />
            <InfoRow
              label="Query param 'ref'"
              value={String(parsed.queryParams?.ref ?? "-")}
            />
          </ThemedView>

          {/* Opening your own deep link re-enters the app at that route */}
          <Pressable
            accessibilityRole="button"
            onPress={() => Linking.openURL(url)}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <ThemedView type="text" style={styles.button}>
              <ThemedText themeColor="background">
                Open this deep link
              </ThemedText>
            </ThemedView>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    padding: Spacing.four,
    gap: Spacing.four,
  },
  card: {
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  link: {
    gap: Spacing.one,
    paddingVertical: Spacing.three,
  },
  url: {
    fontSize: 14,
    lineHeight: 20,
  },
  divider: {
    height: 1,
  },
  button: {
    alignItems: "center",
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
});
