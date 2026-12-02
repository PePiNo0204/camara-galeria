
import { useRef, useState } from "react";
import { Alert, Button, Image, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions, type CameraType } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import { File } from "expo-file-system";

type Captura = { uri: string; tipo: "foto" | "video" };

export default function App() {
 const cameraRef = useRef<CameraView | null>(null);
 const [permission, requestPermission] = useCameraPermissions();
 const [facing, setFacing] = useState<CameraType>("back");
 const [ready, setReady] = useState(false);

   function cambiarLente() {
    setReady(false);
    setFacing(actual => actual === "back" ? "front" : "back");
  }

 if (!permission) return <Text>Consultando permiso...</Text>;
 if (!permission.granted) return (
    <View style={styles.center}>
    <Text>Se necesita permiso para usar la cámara.</Text>
    <Button title="Permitir cámara" onPress={requestPermission} />
    </View>
 );
 return (
  <View style={styles.container}>
    <CameraView ref={cameraRef} style={styles.camera}
      facing={facing} onCameraReady={() => setReady(true)} />
    <Text style={styles.label}>{ready ? "Cámara lista" : "Iniciando..."}</Text>
    <Button title="Cambiar frontal/posterior" onPress={cambiarLente} />
  </View>
 );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#101820" },
  center: { flex: 1, justifyContent: "center", padding: 24 },
  camera: { flex: 1 },
  label: { color: "white", textAlign: "center", padding: 18 },
});

