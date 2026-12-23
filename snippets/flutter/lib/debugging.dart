import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/foundation.dart';

FishjamClient debugClient() {
  // docs:start debug
  final client = FishjamClient(debug: true);
  // docs:end debug
  return client;
}

// docs:start statistics
Future<void> logReceivedBytes(FishjamClient client) async {
  for (final stat in await client.getStatistics()) {
    if (stat.type == 'inbound-rtp') {
      debugPrint('${stat.values['kind']}: ${stat.values['bytesReceived']}');
    }
  }
}
// docs:end statistics

Future<List<RtcStats>> trackStatistics(
  FishjamClient client,
  RemoteTrackContext track,
) async {
  // docs:start track-statistics
  final statistics = await client.getStatistics(track.track);
  // docs:end track-statistics
  return statistics;
}
