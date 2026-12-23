// docs:start actions
import 'dart:async';

// docs:end actions
import 'package:fishjam_client/fishjam_client.dart';

// docs:start start
Future<MediaStream> startCall(FishjamClient client, String peerToken) async {
  final media = await navigator.mediaDevices.getUserMedia({
    'audio': true,
    'video': {'facingMode': 'user', 'width': 1280, 'height': 720},
  });

  try {
    await ForegroundService.instance.start(
      const ForegroundServiceConfig(
        enableCamera: true,
        enableMicrophone: true,
        notificationTitle: 'Team standup',
        notificationContent: 'Tap to return to the call.',
      ),
    );
    await CallKit.instance.startSession(
      const CallKitConfig(displayName: 'Team standup', isVideo: true),
    );

    await client.connect(
      url: fishjamUrlFromId('your-fishjam-id'),
      token: peerToken,
    );
    await client.addTrack(
      media.getVideoTracks().first,
      metadata: const TrackMetadata(type: TrackType.camera),
    );
    await client.addTrack(
      media.getAudioTracks().first,
      metadata: const TrackMetadata(type: TrackType.microphone),
    );
  } catch (_) {
    await endCall(client, media);
    rethrow;
  }
  return media;
}
// docs:end start

// docs:start end
Future<void> endCall(FishjamClient client, MediaStream media) async {
  await client.leave();
  await ForegroundService.instance.stop();
  await CallKit.instance.endSession();
  for (final track in media.getTracks()) {
    await track.stop();
  }
}
// docs:end end

// docs:start actions
StreamSubscription<CallKitAction> handleCallKit(
  FishjamClient client,
  MediaStream media,
) {
  return CallKit.instance.actions.listen((action) async {
    switch (action) {
      case CallKitEnded():
        await endCall(client, media);
      case CallKitMuted(:final isMuted):
        await setMuted(client, media.getAudioTracks().first, muted: isMuted);
      default:
        break;
    }
  });
}

Future<void> setMuted(
  FishjamClient client,
  MediaStreamTrack microphone, {
  required bool muted,
}) async {
  final metadata = TrackMetadata(type: TrackType.microphone, paused: muted);
  final tracks = client.localPeer?.tracks.values ?? <LocalTrackContext>[];
  final track = tracks
      .where((track) => track.metadata?.type == TrackType.microphone)
      .firstOrNull;

  if (track != null) {
    await client.replaceTrack(track.trackId, muted ? null : microphone);
    client.updateTrackMetadata(track.trackId, metadata);
  } else if (!muted) {
    await client.addTrack(microphone, metadata: metadata);
  }
}
// docs:end actions
