# NOMAD X for Android

Native Android client built with Kotlin and Jetpack Compose.

## Features

- Responsive dashboard and native AI chat screen.
- Connects to the NOMAD X API using HTTPS.
- Sends chat history to the server-side OpenAI-compatible provider.
- Does not store provider API keys on the device.

## Connect the app

1. Deploy the NOMAD X API behind HTTPS.
2. Configure `AI_BASE_URL`, `AI_MODEL`, and any provider key on the API server.
3. Set `WEB_ORIGIN` for your web app if using the browser client.
4. Open the Android app and enter the API's base HTTPS URL, without `/api/v1/ai/chat`.

The Android client does not run Ollama, Qdrant, indexing or other server workloads on the phone. The API must be reachable from the device.

## Build

Open this directory in Android Studio and allow Gradle sync. Then build the `app` configuration.

Requirements:
- JDK 17
- Android SDK Platform 35
- Android Gradle Plugin 8.7.3

GitHub Actions also builds a debug APK and uploads it as the `nomad-x-android-debug-apk` artifact on each successful workflow run.
