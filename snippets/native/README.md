# Native SDK snippets

The Swift and Kotlin code shown in `docs/how-to/native/` and the
[iOS & Android quick start](../../docs/tutorials/native-quick-start.mdx) lives
here first, so it can be compiled against the published iOS and Android SDKs.
The docs build only type-checks TypeScript, so this is the only check native
code samples get.

- `ios/` is a Swift package with one `.swift` file per docs page, named after
  the page (`connecting.mdx` → `ios/Connecting.swift`).
- `android/` is a Gradle project with the matching `.kt` files
  (`connecting.mdx` → `android/Connecting.kt`), in the package
  `io.fishjam.example.docsnippets`.

Both depend on the SDK version the docs install. When the docs move to a new
SDK version, change it in `ios/Package.swift`, `android/build.gradle.kts` and
the pages in the same pull request.

## Regions

Wrap each piece of code a page shows in a named region:

```swift
// docs:start join-room
try await client.joinRoom(peerToken: peerToken)
// docs:end join-room
```

The page shows the code between the markers, without the indentation its lines
share. Anything outside the regions (imports, a function around the code,
placeholder values) only exists to make the file compile.

- **Several regions in one block:** a code block can show several regions in a
  row, separated by a blank line, such as the imports and then the function.
- **A region in parts:** start and end a region with the same name more than
  once to leave code out of the middle. The page shows the parts joined.
- **An empty step:** a `// docs:stub TEXT` line right before a region makes the
  regions around it show it with an empty body and `// TEXT` inside. The quick
  start uses this for a function that one step leaves empty and the next step
  fills in. The region also matches a block on its own, empty or full.

Blocks titled with a build file (`Package.swift` or a `.gradle.kts` file) show
a user's project setup, which these projects can't compile, so they aren't
checked. Every other Swift and Kotlin block is, including titled ones such as
` ```kotlin title="MainActivity.kt" `.

## Checks

The **Native snippets** workflow runs these on every pull request and every
push to `main` that changes the native pages or snippets. Run them locally the
same way.

Check that every Swift and Kotlin block on the pages matches a region, that
every region is on its page, and that every snippet file belongs to a page:

```bash
node scripts/check_native_snippets.mjs
```

Compile the iOS snippets (needs Xcode):

```bash
cd snippets/native/ios
xcodebuild build -scheme DocSnippets -destination "generic/platform=iOS Simulator"
```

Compile the Android snippets (needs JDK 17 or 21 and the Android SDK, found
through `ANDROID_HOME` or a `local.properties` file with `sdk.dir`):

```bash
cd snippets/native/android
./gradlew compileDebugKotlin
```

If your default `java` is newer than 21, point `JAVA_HOME` at another JDK, for
example the one bundled with Android Studio:

```bash
JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" ./gradlew compileDebugKotlin
```

To change code on a page, change it in the snippet file, compile it, and copy
the region to the page.
