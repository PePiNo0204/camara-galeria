
Preguntas de cierre
1. ¿Qué diferencia existe entre tener permiso para abrir cámara y permiso para guardar en galería?

Son permisos distintos, porque protegen recursos distintos. -El de cámara y el de micrófono permite capturar con el     sensor, y se pide con useCameraPermissions. 
-El de galería permite escribir en la biblioteca multimedia del usuario, y se pide con MediaLibrary.requestPermissionsAsync(true).

2. ¿Por qué cameraRef es una referencia y facing es un estado?

-cameraRef es una referencia porque solo apunta a la instancia de CameraView para llamar métodos imperativos, como takePictureAsync, recordAsync y stopRecording.
-facing es un estado porque cambiarlo debe actualizar la pantalla.

3. ¿En qué momento una captura pasa de caché a galería?

- Solo cuando se ejecuta MediaLibrary.Asset.create(captura.uri) dentro de guardarCaptura, y únicamente si el usuario concedió el permiso de escritura.
Antes de eso, takePictureAsync y recordAsync solo dejaron un archivo temporal en la caché de la app, y la URI identifica ese archivo. La pantalla de revisión también usa esa URI temporal. Si el usuario descarta, el archivo se borra de la caché y nunca llega a la galería.

4. ¿Por qué recordAsync requiere esperar hasta detener la grabación?

devuelve una promesa que queda pendiente mientras se graba.

5. ¿Qué cambia si se niega el permiso de micrófono?

-si el permiso no está concedido se muestra una alerta ("El video con sonido requiere micrófono") y se hace return, así que no se graba nada. Las fotos no se ven afectadas, porque el micrófono solo se pide al iniciar un video y no al tomar fotos.