# VazifaAI — Flutter Android & Firebase Build Guide

> **Note:** This AI Studio environment runs a live Node.js + React + Express web application on port 3000 (where you can test the complete AI Homework Assistant immediately). Because Flutter SDK and Android SDK/Gradle are not installed in the web preview container, compiled `.apk` binaries cannot be built directly inside this container. Below are the exact instructions to build the Debug and Release APKs locally using the files in `flutter_app/`.

## 1. Prerequisites
- Flutter SDK `>= 3.22` (`flutter doctor`)
- Android Studio + Android SDK (API 34+) + Java 17
- Firebase CLI (`npm install -g firebase-tools`) & FlutterFire CLI (`dart pub global activate flutterfire_cli`)

## 2. Firebase Configuration
1. Create a Firebase project in the Firebase Console.
2. Enable **Authentication → Google Sign-In**.
3. Enable **Cloud Firestore**, **Firebase Storage**, and upgrade to the **Blaze plan** for Cloud Functions.
4. Register your Android app (`com.vazifaai.app`), download `google-services.json`, and place it in `flutter_app/android/app/google-services.json`.
5. Run `flutterfire configure` inside `flutter_app/`.
6. Deploy security rules and Cloud Functions:
   ```bash
   cd flutter_app/firebase
   firebase deploy --only firestore:rules,storage
   cd functions && npm install
   firebase functions:secrets:set GEMINI_API_KEY
   firebase deploy --only functions
   ```
7. VIP enforcement (`auragrow122@gmail.com`) and the daily 4-image counter run strictly inside the `solveHomework` Cloud Function and are locked down by `firestore.rules`.

## 3. Android Permissions (`android/app/src/main/AndroidManifest.xml`)
Add:
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
```

## 4. Build Debug & Release APKs
```bash
cd flutter_app
mkdir -p assets/images
cp ../src/assets/images/dog_mascot_avatar_*.jpg assets/images/dog_mascot.jpg
flutter pub get

# Debug APK (output: build/app/outputs/flutter-apk/app-debug.apk)
flutter build apk --debug

# Release APK (output: build/app/outputs/flutter-apk/app-release.apk)
flutter build apk --release
```
