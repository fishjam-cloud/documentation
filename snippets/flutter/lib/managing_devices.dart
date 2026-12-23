import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/material.dart';

// docs:start switch-camera
import 'package:flutter_webrtc/flutter_webrtc.dart' show Helper;

// docs:end switch-camera

// docs:start toggle
LocalTrackContext? findLocalTrack(FishjamClient client, TrackType type) {
  final tracks = client.localPeer?.tracks.values ?? <LocalTrackContext>[];
  return tracks.where((track) => track.metadata?.type == type).firstOrNull;
}

Future<void> toggleMicrophone(
  FishjamClient client,
  MediaStreamTrack microphone,
) async {
  final track = findLocalTrack(client, TrackType.microphone);
  if (track == null) {
    await client.addTrack(
      microphone,
      metadata: const TrackMetadata(type: TrackType.microphone),
    );
    return;
  }

  final mute = !track.isMuted;
  await client.replaceTrack(track.trackId, mute ? null : microphone);
  client.updateTrackMetadata(
    track.trackId,
    TrackMetadata(type: TrackType.microphone, paused: mute),
  );
}
// docs:end toggle

// docs:start toggle-button
class MicrophoneButton extends StatelessWidget {
  const MicrophoneButton({
    super.key,
    required this.client,
    required this.microphone,
  });

  final FishjamClient client;
  final MediaStreamTrack microphone;

  @override
  Widget build(BuildContext context) {
    return StreamBuilder(
      stream: client.events,
      builder: (context, _) {
        final track = findLocalTrack(client, TrackType.microphone);
        final muted = track?.isMuted ?? true;
        return FilledButton(
          onPressed: client.status == ConnectionStatus.joined
              ? () => toggleMicrophone(client, microphone)
              : null,
          child: Text(muted ? 'Unmute' : 'Mute'),
        );
      },
    );
  }
}
// docs:end toggle-button

// docs:start camera-off
Future<void> turnCameraOff(
  FishjamClient client,
  MediaStreamTrack camera,
) async {
  final track = findLocalTrack(client, TrackType.camera);
  if (track != null) {
    await client.replaceTrack(track.trackId, null);
    client.updateTrackMetadata(
      track.trackId,
      const TrackMetadata(type: TrackType.camera, paused: true),
    );
  }
  await camera.stop();
}
// docs:end camera-off

// docs:start camera-on
Future<MediaStream> turnCameraOn(FishjamClient client) async {
  final media = await navigator.mediaDevices.getUserMedia({
    'video': {'facingMode': 'user', 'width': 1280, 'height': 720},
  });
  final camera = media.getVideoTracks().first;
  const metadata = TrackMetadata(type: TrackType.camera);

  final track = findLocalTrack(client, TrackType.camera);
  if (track == null) {
    await client.addTrack(camera, metadata: metadata);
  } else {
    await client.replaceTrack(track.trackId, camera);
    client.updateTrackMetadata(track.trackId, metadata);
  }
  return media;
}
// docs:end camera-on

// docs:start switch-camera
Future<bool> switchCamera(MediaStreamTrack camera) =>
    Helper.switchCamera(camera);
// docs:end switch-camera

// docs:start speaker
Future<void> setSpeaker({required bool enabled}) {
  return AudioOutputManager.instance.ios.overrideAudioOutput(
    enabled ? IosAudioOutputOverride.speaker : IosAudioOutputOverride.none,
  );
}
// docs:end speaker

// docs:start audio-output
Future<void> showAudioOutputs(BuildContext context) async {
  final manager = AudioOutputManager.instance;
  final outputs = await manager.getAvailableAudioOutputs();
  if (!context.mounted) return;

  await showModalBottomSheet<void>(
    context: context,
    builder: (context) => ListView(
      children: [
        for (final output in outputs)
          ListTile(
            title: Text(output.name),
            onTap: () {
              manager.android.selectAudioOutput(output.id);
              Navigator.pop(context);
            },
          ),
      ],
    ),
  );
}
// docs:end audio-output
