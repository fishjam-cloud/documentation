// docs:start events
import 'dart:async';

// docs:end events

import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/material.dart';

// docs:start banner
class ReconnectionBanner extends StatelessWidget {
  const ReconnectionBanner({super.key, required this.client});

  final FishjamClient client;

  @override
  Widget build(BuildContext context) {
    return StreamBuilder(
      stream: client.events,
      builder: (context, _) => client.isReconnecting
          ? const Text('Connection lost. Reconnecting…')
          : const SizedBox.shrink(),
    );
  }
}
// docs:end banner

// docs:start events
StreamSubscription<FishjamEvent> logReconnection(FishjamClient client) {
  return client.events.listen((event) {
    switch (event) {
      case ReconnectionStarted():
        debugPrint('Connection lost, reconnecting');
      case Reconnected():
        debugPrint('Back in the room');
      case ReconnectionFailed():
        debugPrint("Couldn't reconnect");
      default:
        break;
    }
  });
}
// docs:end events

FishjamClient patientClient() {
  // docs:start config
  final client = FishjamClient(
    reconnect: const ReconnectConfig(
      maxAttempts: 5,
      initialDelay: Duration(seconds: 1),
      delay: Duration(seconds: 1),
    ),
  );
  // docs:end config
  return client;
}

FishjamClient oneShotClient() {
  // docs:start disabled
  final client = FishjamClient(reconnect: ReconnectConfig.disabled);
  // docs:end disabled
  return client;
}
