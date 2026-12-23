import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/material.dart';

// docs:start open
Future<MediaStream?> openCameraAndMicrophone() async {
  try {
    return await navigator.mediaDevices.getUserMedia({
      'audio': true,
      'video': {'facingMode': 'user', 'width': 1280, 'height': 720},
    });
  } catch (e) {
    debugPrint("Couldn't open the camera and microphone: $e");
    return null;
  }
}
// docs:end open

Future<MediaStream> openMicrophone() async {
  // docs:start audio-only
  final media = await navigator.mediaDevices.getUserMedia({'audio': true});
  // docs:end audio-only
  return media;
}

// docs:start publish
Future<void> publish(FishjamClient client, MediaStream media) async {
  await client.addTrack(
    media.getVideoTracks().first,
    metadata: const TrackMetadata(type: TrackType.camera),
  );
  await client.addTrack(
    media.getAudioTracks().first,
    metadata: const TrackMetadata(type: TrackType.microphone),
  );
}
// docs:end publish

// docs:start preview
class CameraPreview extends StatelessWidget {
  const CameraPreview({super.key, required this.media});

  final MediaStream media;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 240,
      child: RTCView(mediaStream: media, mirror: true),
    );
  }
}
// docs:end preview

// docs:start stop
Future<void> stopDevices(MediaStream media) async {
  for (final track in media.getTracks()) {
    await track.stop();
  }
}
// docs:end stop
