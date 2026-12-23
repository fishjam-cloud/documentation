import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/material.dart';

// docs:start peer-list
class PeerList extends StatelessWidget {
  const PeerList({super.key, required this.client});

  final FishjamClient client;

  @override
  Widget build(BuildContext context) {
    return StreamBuilder(
      stream: client.events,
      builder: (context, _) => ListView(
        children: [
          for (final peer in client.remotePeers.values)
            PeerTile(key: ValueKey(peer.id), peer: peer),
        ],
      ),
    );
  }
}
// docs:end peer-list

// docs:start peer-tile
class PeerTile extends StatelessWidget {
  const PeerTile({super.key, required this.peer});

  final Peer peer;

  RemoteTrackContext? _track(TrackType type) => peer.tracks.values
      .where((track) => track.metadata?.type == type)
      .firstOrNull;

  @override
  Widget build(BuildContext context) {
    final camera = _track(TrackType.camera);
    final cameraOn = camera != null && !camera.metadata!.paused;
    final microphone = _track(TrackType.microphone);
    final speaking = microphone?.vadStatus == VadStatus.speech;

    return Container(
      height: 240,
      foregroundDecoration: BoxDecoration(
        border: speaking ? Border.all(color: Colors.green, width: 3) : null,
      ),
      child: cameraOn
          ? RTCView(
              mediaStream: camera.stream,
              objectFit: RTCViewObjectFit.cover,
            )
          : const Center(child: Text('Camera off')),
    );
  }
}
// docs:end peer-tile
