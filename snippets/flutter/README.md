# Flutter SDK snippets

The code shown in `docs/how-to/flutter/` and the
[Flutter quick start](../../docs/tutorials/flutter-quick-start.mdx) lives here
first, in a Flutter project that depends on the published
[`fishjam_client`](https://pub.dev/packages/fishjam_client) package. The docs
build only type-checks TypeScript, so this is the only check Dart code samples
get.

- `lib/` has one `.dart` file per docs page, named after the page
  (`start-streaming.mdx` → `lib/start_streaming.dart`).
- `android/` has only the two files the pages show: `AndroidManifest.xml` and
  `MainActivity.kt`. `flutter create` generates the rest.

When the docs move to a new SDK version, change it in `pubspec.yaml`, run
`flutter pub get`, and update the pages in the same pull request.

## Regions

Wrap each piece of code a page shows in a named region:

```dart
// docs:start leave
await client.leave();
// docs:end leave
```

In `AndroidManifest.xml`, the markers are `<!-- docs:start NAME -->` and
`<!-- docs:end NAME -->`. Any page can show the regions of the two Android
files.

Regions work as in the [native snippets](../native/README.md#regions),
including regions in parts and empty steps.

Blocks titled with `Info.plist` aren't checked.

## Checks

The **Flutter snippets** workflow runs these on every pull request and every
push to `main` that changes the Flutter pages or snippets. Run them locally the
same way.

Check that every block on the pages matches a region, that every region is on a
page, and that every snippet file belongs to a page:

```bash
node scripts/check_snippets.mjs flutter
```

Check the formatting and compile the Dart code:

```bash
cd snippets/flutter
flutter pub get
dart format --output=none --set-exit-if-changed lib
flutter analyze --fatal-infos
```

Build the quick start as an Android app, which also checks the manifest and
`MainActivity.kt`:

```bash
cd snippets/flutter
flutter create --platforms android .
flutter build apk --debug --target lib/quick_start.dart
```

To change code on a page, change it in the snippet file, run the checks, and
copy the region to the page.
