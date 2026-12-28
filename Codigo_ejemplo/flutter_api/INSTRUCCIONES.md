# Flutter: compilar y conectar al mismo inventario

1. Instala Flutter con VS Code y confirma `flutter doctor`.
2. Ejecuta `flutter create inventario_flutter`, luego `cd inventario_flutter`.
3. Ejecuta `flutter pub add http`.
4. Copia `lib/main.dart` de esta carpeta a `inventario_flutter/lib/main.dart`.
5. Asegúrate de que la API Node se esté ejecutando.
6. Ejecuta `flutter run -d chrome --dart-define=API_URL=http://localhost:3000/api/productos`.

## Otras plataformas

Para el EMULADOR Android estándar, localhost apunta al emulador, NO al servidor Node de la PC:
`flutter run -d android --dart-define=API_URL=http://10.0.2.2:3000/api/productos`
(Usa `flutter devices` para identificar el id real y `-d <id>` cuando sea necesario).

Para un teléfono real, utiliza la dirección IP local de tu PC (por ejemplo, 192.168.x.x), ambos equipos en la misma red. Configura el firewall para permitir temporalmente el acceso al puerto 3000 dentro de esa red.

La aplicación Android necesita permiso INTERNET en `android/app/src/main/AndroidManifest.xml`:
`<uses-permission android:name="android.permission.INTERNET" />` (dentro de <manifest>, fuera de <application>).

Android puede bloquear conexiones HTTP sin cifrar. Únicamente para pruebas locales puedes habilitar `android:usesCleartextTraffic="true"` en la etiqueta `<application>` del manifiesto de depuración; para distribuir usa HTTPS. Flutter web también requiere API accesible públicamente por HTTPS cuando se publica en Internet.

Para macOS, añade `com.apple.security.network.client = true` en los entitlements de DebugProfile y Release si vas a consumir una API.

## Compilaciones

- Web: `flutter build web --dart-define=API_URL=https://tu-dominio.example/api/productos`
- Android APK: `flutter build apk --release --dart-define=API_URL=https://tu-dominio.example/api/productos`
- Android Play Store: `flutter build appbundle --release --dart-define=API_URL=https://tu-dominio.example/api/productos`
- Windows (desde Windows con herramientas C++): `flutter build windows --release --dart-define=API_URL=https://tu-dominio.example/api/productos`
- Linux (desde Linux con dependencias de compilación): `flutter build linux --release --dart-define=API_URL=https://tu-dominio.example/api/productos`
- macOS (desde Mac con Xcode): `flutter build macos --release --dart-define=API_URL=https://tu-dominio.example/api/productos`
- iOS (solo macOS con Xcode, firma de Apple): `flutter build ipa --release --dart-define=API_URL=https://tu-dominio.example/api/productos`

NOTA: `https://tu-dominio.example` es un marcador; se necesita publicar la API Node en un servidor para generar aplicaciones utilizables fuera de la computadora de clase.

MySQL se instala en la computadora del servidor Node y NO en Flutter; revisa proyectos/backend-api/README.md.
