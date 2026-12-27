import * as Linking from "expo-linking";
import { Alert, Button, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export default function OpenLinksDemo() {
  // Safe open: check first, then open
  const open = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert("Can't open this link", url);
    }
  };
  return (
    <SafeAreaView>
      <View style={{ padding: 24, gap: 12 }}>
        {/* Opens the SYSTEM browser (leaves your app) */}
        <Button title="Open website" onPress={() => open("https://expo.dev")} />
        {/* Phone dialer */}
        <Button
          title="Call support"
          onPress={() => open("tel:+919999999999")}
        />
        {/* Email app */}
        <Button
          title="Email us"
          onPress={() => open("mailto:hi@example.com?subject=Hello")}
        />
        {/* Maps */}
        <Button
          title="Open in Maps"
          onPress={() => open("https://maps.google.com/?q=Golaghat")}
        />
        {/* Your app's own settings page in OS settings */}
        <Button title="App settings" onPress={() => Linking.openSettings()} />
      </View>
    </SafeAreaView>
  );
}
