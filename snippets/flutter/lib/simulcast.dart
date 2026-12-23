import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/material.dart';

// docs:start send-all
Future<String> publishCamera(FishjamClient client, MediaStream media) {
  return client.addTrack(
    media.getVideoTracks().first,
    metadata: const TrackMetadata(type: TrackType.camera),
    simulcastConfig: const SimulcastConfig.allVariants(),
  );
}
// docs:end send-all

Future<String> publishTwo(FishjamClient client, MediaStreamTrack camera) async {
  // docs:start send-selected
  final trackId = await client.addTrack(
    camera,
    metadata: const TrackMetadata(type: TrackType.camera),
    simulcastConfig: const SimulcastConfig(
      enabled: true,
      enabledVariants: [Variant.low, Variant.medium],
    ),
  );
  // docs:end send-selected
  return trackId;
}

// docs:start receive
void setCameraQuality(FishjamClient client, Peer peer, Variant variant) {
  for (final track in peer.tracks.values) {
    if (track.metadata?.type == TrackType.camera &&
        track.simulcastConfig.enabledVariants.contains(variant)) {
      client.setTargetTrackEncoding(track.trackId, variant);
    }
  }
}
// docs:end receive

// docs:start badge
class QualityBadge extends StatelessWidget {
  const QualityBadge({super.key, required this.track});

  final RemoteTrackContext track;

  @override
  Widget build(BuildContext context) => Text(track.encoding?.name ?? '');
}
// docs:end badge

// docs:start limit
Future<void> limitCamera(FishjamClient client, String trackId) {
  return client.setTrackBandwidth(
    trackId,
    const BandwidthLimit.simulcast({
      Variant.low: 100,
      Variant.medium: 300,
      Variant.high: 1000,
    }),
  );
}
// docs:end limit

Future<void> limitOther(FishjamClient client, String trackId) async {
  // docs:start limit-single
  await client.setTrackBandwidth(trackId, const BandwidthLimit.single(800));
  // docs:end limit-single
  // docs:start limit-one
  await client.setEncodingBandwidth(trackId, Variant.high, 1200);
  // docs:end limit-one
}
