import { useRef, useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions, useMicrophonePermissions,
  type CameraType, type CameraMode } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import { File } from "expo-file-system";
import { VistaVideo } from "./components/VistaVideo";

type Captura = { uri: string; tipo: "foto" | "video" };

// Botón personalizado que reemplaza al Button básico
function Boton({ titulo, onPress, disabled = false, variante = "secundario" }: {
  titulo: string;
  onPress: () => void;
  disabled?: boolean;
  variante?: "primario" | "secundario" | "peligro";
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled}
      style={({ pressed }) => [
        styles.boton,
        styles[variante],
        disabled && styles.botonDeshabilitado,
        pressed && styles.botonPresionado,
      ]}>
      <Text style={[styles.botonTexto, variante === "primario" && styles.botonTextoOscuro]}>
        {titulo}
      </Text>
    </Pressable>
  );
}

export default function App() {
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [ready, setReady] = useState(false);
  const [captura, setCaptura] = useState<Captura | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [modo, setModo] = useState<CameraMode>("picture");
  const [grabando, setGrabando] = useState(false);
  const [permisoMicrofono, pedirMicrofono] = useMicrophonePermissions();

  function cambiarLente() {
    if (grabando || ocupado) return;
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
      setReady(false);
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
      setReady(false);
      setCaptura(null);
    } catch { Alert.alert("Error", "No se pudo descartar el archivo"); }
  }

  function cambiarModo() {
    if (grabando || ocupado) return;
    setReady(false);
    setModo(actual => actual === "picture" ? "video" : "picture");
  }

  async function iniciarVideo() {
    if (!cameraRef.current || !ready || grabando || ocupado) return;
    let permiso = permisoMicrofono;
    if (!permiso?.granted) permiso = await pedirMicrofono();
    if (!permiso.granted) {
      Alert.alert("Permiso", "El video con sonido requiere micrófono");
      return;
    }
    setGrabando(true);
    try {
      const video = await cameraRef.current.recordAsync({ maxDuration: 30 });
      if (video?.uri) setCaptura({ uri: video.uri, tipo: "video" });
    } catch { Alert.alert("Error", "No se pudo grabar el video"); }
    finally { setGrabando(false); }
  }

  function detenerVideo() { cameraRef.current?.stopRecording(); }

  if (!permission) return <Text>Consultando permiso...</Text>;
  if (!permission.granted) return (
    <View style={styles.center}>
      <Text>Se necesita permiso para usar la cámara.</Text>
      <Boton titulo="Permitir cámara" onPress={requestPermission} variante="primario" />
    </View>
  );

  if (captura) return (
    <View style={styles.center}>
      <Text>{captura.tipo === "foto" ? "Revisar foto" : "Revisar video"}</Text>
      {captura.tipo === "foto" ? (
        <Image source={{ uri: captura.uri }}
          style={{ width: "100%", height: 380 }} resizeMode="contain" />
      ) : (
        <VistaVideo key={captura.uri} uri={captura.uri} />
      )}
      <Boton titulo="Guardar en galería" onPress={guardarCaptura}
        disabled={ocupado} variante="primario" />
      <Boton titulo="Descartar" onPress={descartarCaptura}
        disabled={ocupado} variante="peligro" />
    </View>
  );

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera}
        facing={facing} mode={modo} onCameraReady={() => setReady(true)} />
      <View style={styles.controles}>
        <Text style={styles.label}>
          {grabando ? "Grabando..." : ready ? "Cámara lista" : "Iniciando..."}
        </Text>
        <Boton titulo="Cambiar frontal/posterior" onPress={cambiarLente}
          disabled={grabando || ocupado} />
        <Boton titulo={modo === "picture" ? "Pasar a video" : "Pasar a foto"}
          onPress={cambiarModo} disabled={grabando || ocupado} />
        {modo === "picture" ? (
          <Boton titulo="Tomar foto" onPress={tomarFoto}
            disabled={!ready || ocupado} variante="primario" />
        ) : (
          <Boton titulo={grabando ? "Detener video" : "Grabar video"}
            onPress={grabando ? detenerVideo : iniciarVideo}
            disabled={!ready || ocupado}
            variante={grabando ? "peligro" : "primario"} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#101820", paddingTop: 40 },
  center: { flex: 1, justifyContent: "center", padding: 24, paddingBottom: 60, gap: 10 },
  camera: { flex: 1 },
  controles: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 60, gap: 8 },
  label: { color: "white", textAlign: "center", padding: 8 },

  // Botones
  boton: {
    paddingVertical: 14, paddingHorizontal: 20, borderRadius: 28,
    alignItems: "center", justifyContent: "center",
  },
  primario: { backgroundColor: "#FFD60A" },
  secundario: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.35)",
  },
  peligro: { backgroundColor: "#FF3B30" },
  botonDeshabilitado: { opacity: 0.4 },
  botonPresionado: { transform: [{ scale: 0.97 }], opacity: 0.85 },
  botonTexto: { color: "white", fontSize: 16, fontWeight: "600" },
  botonTextoOscuro: { color: "#101820" },
});