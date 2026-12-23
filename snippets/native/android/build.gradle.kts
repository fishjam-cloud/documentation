plugins {
    id("com.android.library") version "8.7.3"
    id("org.jetbrains.kotlin.android") version "2.0.21"
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21"
}

// Keep the version in step with the one docs/how-to/native/installation.mdx installs.
val fishjamVersion = "0.32.0"

android {
    namespace = "io.fishjam.example.docsnippets"
    compileSdk = 35

    defaultConfig {
        minSdk = 24
    }

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    // The snippet files sit next to this build file, one per docs page.
    sourceSets.getByName("main").kotlin {
        srcDir(".")
        exclude("*.kts", "build/**", ".gradle/**", "gradle/**")
    }
    compilerOptions {
        jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
    }
}

dependencies {
    implementation("io.fishjam:android-client:$fishjamVersion")
    implementation("io.fishjam:android-client-voip:$fishjamVersion")

    implementation(platform("androidx.compose:compose-bom:2024.10.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
}
