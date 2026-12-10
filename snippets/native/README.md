# Native SDK snippets

The Swift and Kotlin code shown in `docs/how-to/native/` lives here first, so it
can be compiled against the iOS and Android SDKs. The docs build only
type-checks TypeScript, so this is the only check native code samples get.

- `ios/` holds one `.swift` file per docs page, named after the page
  (`connecting.mdx` → `ios/Connecting.swift`).
- `android/` holds the matching `.kt` files
  (`connecting.mdx` → `android/Connecting.kt`), in the package
  `io.fishjam.example.docsnippets`.

## Regions

Wrap each piece of code a page shows in a named region:

```swift
// docs:start join-room
try await client.joinRoom(peerToken: peerToken)
// docs:end join-room
```

The code between the markers goes into the page verbatim. Anything outside the
regions (imports, a function around the code, placeholder values) only exists
to make the file compile.

## Compiling

`compile.sh` copies the snippets into the example apps of a `web-client-sdk`
checkout, builds both apps and removes the copies again:

```bash
snippets/native/compile.sh /path/to/web-client-sdk
```

Pass `ios` or `android` as a second argument to build only one platform. The
checkout must be on the SDK version the pages document, with its dependencies
installed (`yarn install`) and a `.env` the iOS example accepts. Building
needs Xcode, xcodegen, Rust with the iOS and Android targets, `cargo-ndk` and
the Android NDK, the same as the SDK repository itself.

Gradle needs JDK 17 or 21; newer JDKs fail before the build starts. If your
default `java` is newer, point `JAVA_HOME` at another one, for example the JDK
bundled with Android Studio:

```bash
JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" \
  snippets/native/compile.sh /path/to/web-client-sdk
```
