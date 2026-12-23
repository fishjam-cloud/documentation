// docs:start imports
import 'dart:io';

import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter_webrtc/flutter_webrtc.dart' show Helper;

// docs:end imports

// docs:start start
Future<MediaStream> startScreenShare(FishjamClient client) async {
  if (Platform.isAndroid) {
    final allowed = await Helper.requestCapturePermission();
    if (!allowed) throw Exception("The user didn't allow screen capture");

    await ForegroundService.instance.start(
      const ForegroundServiceConfig(
        enableCamera: true,
        enableMicrophone: true,
        enableScreenSharing: true,
      ),
    );
    // `start` completes slightly before Android applies the new service type.
    await Future<void>.delayed(const Duration(milliseconds: 500));
  }

  final screen = await navigator.mediaDevices.getDisplayMedia({'video': true});
  await client.addTrack(
    screen.getVideoTracks().first,
    metadata: const TrackMetadata(type: TrackType.screenShareVideo),
  );
  return screen;
}
// docs:end start

// docs:start stop
Future<void> stopScreenShare(FishjamClient client, MediaStream screen) async {
  final tracks = client.localPeer?.tracks.values ?? <LocalTrackContext>[];
  for (final track in tracks) {
    if (track.metadata?.type == TrackType.screenShareVideo) {
      await client.removeTrack(track.trackId);
    }
  }
  for (final track in screen.getTracks()) {
    await track.stop();
  }
}
// docs:end stop
