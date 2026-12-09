import java.io.File
import java.util.Properties

plugins {
    id("com.android.application")
}

android {
    namespace = "com.sirkula.app"
    compileSdk = 37
    buildToolsVersion = "36.0.0"

    defaultConfig {
        applicationId = "com.sirkula.app"
        minSdk = 26
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"

        val appUrl = (project.findProperty("sirkula.appUrl") as String?) ?: "http://127.0.0.1:3000"
        buildConfigField("String", "APP_URL", "\"$appUrl\"")
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
        }
    }
}

/*
 * Dev server web berjalan di komputer. `adb reverse` membuat localhost:3000
 * di perangkat/emulator mengarah ke localhost:3000 di komputer, sehingga
 * WebView bisa memakai http://127.0.0.1:3000 tanpa bergantung pada firewall
 * atau alamat IP LAN.
 *
 * Task ini otomatis berjalan sebelum `installDebug`, yaitu task yang dipakai
 * tombol Run di Android Studio. Kalau tidak ada perangkat, hasilnya diabaikan
 * agar build APK tetap bisa dilakukan.
 */
val adbReverse = tasks.register<Exec>("adbReverse") {
    group = "install"
    description = "Meneruskan port 3000 perangkat ke dev server Sirkula di komputer."

    val localProperties = Properties().apply {
        val file = rootProject.file("local.properties")
        if (file.exists()) {
            file.inputStream().use { load(it) }
        }
    }
    val sdkPath = System.getenv("ANDROID_HOME")
        ?: System.getenv("ANDROID_SDK_ROOT")
        ?: localProperties.getProperty("sdk.dir")
        ?: ""
    val adbName = if (System.getProperty("os.name").lowercase().contains("win")) "adb.exe" else "adb"
    val adbPath = if (sdkPath.isNotBlank()) {
        File(sdkPath, "platform-tools/$adbName").absolutePath
    } else {
        adbName
    }

    commandLine(adbPath, "reverse", "tcp:3000", "tcp:3000")
    isIgnoreExitValue = true
}

tasks.matching { it.name == "installDebug" }.configureEach {
    dependsOn(adbReverse)
}
