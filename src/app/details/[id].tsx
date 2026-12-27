import { InfoRow } from "@/components/info-row";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";

const DetailsScreen = () => {
  const { id, ref } = useLocalSearchParams<{ id: string; ref?: string }>();

  return (
    <ThemedView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <ThemedText type="small" themeColor="textSecondary">
            Opened via deep link
          </ThemedText>
          <ThemedText type="subtitle" accessibilityRole="header">
            Item #{id}
          </ThemedText>
        </View>

        <ThemedView type="backgroundElement" style={styles.card}>
          <InfoRow label="Route param 'id'" value={id ?? "-"} />

          <ThemedView type="backgroundSelected" style={styles.divider} />

          <InfoRow label="Query param 'ref'" value={ref ?? "-"} />
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
};

export default DetailsScreen;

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
  divider: {
    height: 1,
  },
});
