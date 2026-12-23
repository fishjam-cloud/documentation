import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/material.dart';

// docs:start view
class PeerVideo extends StatelessWidget {
  const PeerVideo({super.key, required this.track});

  final RemoteTrackContext track;

  @override
  Widget build(BuildContext context) {
    return PictureInPictureView(
      mediaStream: track.stream,
      pipOptions: const PictureInPictureOptions(),
    );
  }
}
// docs:end view

Widget customized(RemoteTrackContext track) {
  final cameraOff = track.metadata?.paused ?? false;
  return
  // docs:start options
  PictureInPictureView(
    mediaStream: cameraOff ? null : track.stream,
    pipOptions: const PictureInPictureOptions(
      startAutomatically: false,
      fallbackLabel: 'Camera off',
      allowsCameraInBackground: true,
    ),
  )
  // docs:end options
  ;
}

// docs:start controller
class PeerVideoWithButton extends StatefulWidget {
  const PeerVideoWithButton({super.key, required this.track});

  final RemoteTrackContext track;

  @override
  State<PeerVideoWithButton> createState() => _PeerVideoWithButtonState();
}

class _PeerVideoWithButtonState extends State<PeerVideoWithButton> {
  final _pip = PictureInPictureController();

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SizedBox(
          height: 240,
          child: PictureInPictureView(
            mediaStream: widget.track.stream,
            controller: _pip,
            pipOptions: const PictureInPictureOptions(),
          ),
        ),
        FilledButton(
          onPressed: _pip.start,
          child: const Text('Picture in Picture'),
        ),
      ],
    );
  }
}
// docs:end controller
