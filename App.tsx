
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
  const [captura, setCaptura] = useState<Captura | null>(null);
  const [ocupado, setOcupado] = useState(false);

   function cambiarLente() {
    setReady(false);
    setFacing(actual => actual === "back" ? "front" : "back");
  }
    async function tomarFoto() {
    if (!cameraRef.current || !ready || ocupado) return;
    setOcupado(true);
    try {
      const foto = await cameraRef.current.takePictureAsync();
      if (foto?.uri) setCaptura({ uri: foto.uri, tipo: "foto" });
    } catch { Alert.alert("Error", "No se pudo tomar la foto"); }
    finally { setOcupado(false); }
  }

  async function guardarCaptura() {
    if (!captura || ocupado) return;
    setOcupado(true);
    try {
      const permiso = await MediaLibrary.requestPermissionsAsync(true);
      if (!permiso.granted) {
        Alert.alert("Permiso", "Autoriza guardar en la galería");
        return;
      }
      await MediaLibrary.Asset.create(captura.uri);
      setCaptura(null);
      Alert.alert("Guardado", "Busca el archivo en Fotos o Galería");
    } catch { Alert.alert("Error", "No se pudo guardar"); }
    finally { setOcupado(false); }
  }

  async function descartarCaptura() {
    if (!captura || ocupado) return;
    try {
      const archivo = new File(captura.uri);
      if (archivo.exists) archivo.delete();
      setCaptura(null);
    } catch { Alert.alert("Error", "No se pudo descartar el archivo"); }
  }

 if (!permission) return <Text>Consultando permiso...</Text>;
 if (!permission.granted) return (
    <View style={styles.center}>
    <Text>Se necesita permiso para usar la cámara.</Text>
    <Button title="Permitir cámara" onPress={requestPermission} />
    </View>
 );
  if (captura?.tipo === "foto") return (
    <View style={styles.center}>
      <Image source={{ uri: captura.uri }}
        style={{ width: "100%", height: 380 }} resizeMode="contain" />
      <Button title="Guardar en galería" onPress={guardarCaptura} />
      <Button title="Descartar" onPress={descartarCaptura} />
    </View>
  );

 return (
  <View style={styles.container}>
    <CameraView ref={cameraRef} style={styles.camera}
      facing={facing} onCameraReady={() => setReady(true)} />
    <Text style={styles.label}>{ready ? "Cámara lista" : "Iniciando..."}</Text>
    <Button title="Cambiar frontal/posterior" onPress={cambiarLente} />
          <Button title="Tomar foto" onPress={tomarFoto} disabled={!ready || ocupado} />
  </View>
 );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#101820" },
  center: { flex: 1, justifyContent: "center", padding: 24 },
  camera: { flex: 1 },
  label: { color: "white", textAlign: "center", padding: 18 },
});

