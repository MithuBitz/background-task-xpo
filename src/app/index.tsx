import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Button } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function InAppBrowser() {
  const [result, setResult] = useState<WebBrowser.WebBrowserResult | null>(
    null,
  );

  const openInApp = async () => {
    const result = await WebBrowser.openBrowserAsync("https://expo.dev", {
      toolbarColor: "#208AEF",
      controlsColor: "#FFFFFF",
      enableBarCollapsing: true,
    });
    setResult(result);
  };

  const openMail = async () => {
    const url =
      "mailto:mibotechdeveloper@gmail.com?subject=Hello&body=Sent%20from%20my%20app";
    try {
      const canOpen = await Linking.canOpenURL(url);
      console.log("Can Open: ", canOpen);

      await Linking.openURL(url);
    } catch (error) {
      console.warn("No email client available");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ThemedView style={{ padding: 24, gap: 12 }}>
        <Button title="Open page in-app" onPress={openInApp} />
        <Button title="Open mail" onPress={openMail} />
        <ThemedText>
          {result ? JSON.stringify(result) : "Not opened yet"}
        </ThemedText>
      </ThemedView>
    </SafeAreaView>
  );
}
