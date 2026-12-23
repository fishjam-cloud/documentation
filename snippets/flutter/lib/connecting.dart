// docs:start events
import 'dart:async';

// docs:end events
// docs:start sandbox-token
import 'dart:convert';

import 'package:http/http.dart' as http;
// docs:end sandbox-token

import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/material.dart';

// docs:start create-client
class CallScreen extends StatefulWidget {
  const CallScreen({super.key});

  @override
  State<CallScreen> createState() => _CallScreenState();
}

class _CallScreenState extends State<CallScreen> {
  final _client = FishjamClient();

  @override
  void dispose() {
    _client.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => const Placeholder();
}
// docs:end create-client

// docs:start sandbox-token

Future<String> getSandboxPeerToken({
  required String roomName,
  required String peerName,
  String roomType = 'conference',
}) async {
  final url = Uri.parse('your-sandbox-api-url').replace(
    queryParameters: {
      'roomName': roomName,
      'peerName': peerName,
      'roomType': roomType,
    },
  );
  final response = await http.get(url);
  if (response.statusCode != 200) {
    throw Exception('The Sandbox API returned ${response.statusCode}');
  }
  return jsonDecode(response.body)['peerToken'] as String;
}
// docs:end sandbox-token

// docs:start join
Future<void> join(FishjamClient client, String peerToken) async {
  try {
    await client.connect(
      url: fishjamUrlFromId('your-fishjam-id'),
      token: peerToken,
      peerMetadata: {'name': 'Alice'},
    );
  } on FishjamException catch (e) {
    debugPrint("Couldn't join the room: ${e.message}");
  }
}
// docs:end join

// docs:start status
class ConnectionStatusText extends StatelessWidget {
  const ConnectionStatusText({super.key, required this.client});

  final FishjamClient client;

  @override
  Widget build(BuildContext context) {
    return StreamBuilder(
      stream: client.events,
      builder: (context, _) => Text(switch (client.status) {
        ConnectionStatus.idle => 'Not connected',
        ConnectionStatus.connecting ||
        ConnectionStatus.authenticated => 'Connecting…',
        ConnectionStatus.joined => 'Connected',
        ConnectionStatus.reconnecting => 'Reconnecting…',
        ConnectionStatus.disconnected => 'Disconnected',
      }),
    );
  }
}
// docs:end status

// docs:start events
StreamSubscription<FishjamEvent> logRoomEvents(FishjamClient client) {
  return client.events.listen((event) {
    switch (event) {
      case Joined(:final peers):
        debugPrint('Joined a room with ${peers.length} other peers');
      case PeerJoined(:final peer):
        debugPrint('${peer.id} joined');
      case PeerLeft(:final peer):
        debugPrint('${peer.id} left');
      case Disconnected(:final reason):
        debugPrint('Disconnected: ${reason.name}');
      default:
        break;
    }
  });
}
// docs:end events

Future<String> audioOnlyToken() async {
  // docs:start audio-only
  final peerToken = await getSandboxPeerToken(
    roomName: 'audio-room',
    peerName: 'user',
    roomType: 'audio_only',
  );
  // docs:end audio-only
  return peerToken;
}

Widget leaveButton(FishjamClient client) {
  return
  // docs:start leave
  FilledButton(onPressed: client.leave, child: const Text('Leave the room'))
  // docs:end leave
  ;
}
