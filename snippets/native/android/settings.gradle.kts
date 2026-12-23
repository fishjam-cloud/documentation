// Compiles the Kotlin snippets of the Android docs pages against the published SDK.
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        // The Fishjam WebRTC build comes from JitPack.
        maven { url = uri("https://www.jitpack.io") }
    }
}

rootProject.name = "doc-snippets"
