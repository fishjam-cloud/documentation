// docs:start changes
import 'dart:async';

// docs:end changes

import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/foundation.dart';

// docs:start set
Future<void> join(FishjamClient client, String peerToken) {
  return client.connect(
    url: fishjamUrlFromId('your-fishjam-id'),
    token: peerToken,
    peerMetadata: {'name': 'Alice', 'handRaised': false},
  );
}
// docs:end set

// docs:start update
void raiseHand(FishjamClient client) {
  client.updatePeerMetadata({'name': 'Alice', 'handRaised': true});
}
// docs:end update

// docs:start read
String? displayName(Peer peer) => switch (peer.metadata.peer) {
  {'name': final String name} => name,
  _ => null,
};
// docs:end read

// docs:start read-server
String? role(Peer peer) => switch (peer.metadata.server) {
  {'role': final String role} => role,
  _ => null,
};
// docs:end read-server

// docs:start changes
StreamSubscription<FishjamEvent> watchHands(FishjamClient client) {
  return client.events.listen((event) {
    if (event case PeerUpdated(:final peer)) {
      if (peer.metadata.peer case {'handRaised': true}) {
        debugPrint('${displayName(peer)} raised their hand');
      }
    }
  });
}
// docs:end changes
