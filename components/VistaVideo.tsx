import { View } from "react-native";
import { VideoView, useVideoPlayer } from "expo-video";

export function VistaVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri);
  return (
    <View style={{ flex: 1 }}>
      <VideoView player={player} nativeControls
        style={{ flex: 1 }} contentFit="contain" />
    </View>
  );
}