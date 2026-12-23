// docs:start sandbox-tokens
import 'dart:convert';

import 'package:http/http.dart' as http;
// docs:end sandbox-tokens

import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/material.dart';

// docs:start sandbox-tokens

const sandboxApiUrl = 'your-sandbox-api-url';

Future<String> getSandboxStreamerToken(String roomName) async {
  final url = Uri.parse('$sandboxApiUrl/livestream?roomName=$roomName');
  final response = await http.get(url);
  if (response.statusCode != 200) {
    throw Exception('The Sandbox API returned ${response.statusCode}');
  }
  return jsonDecode(response.body)['streamerToken'] as String;
}

Future<String> getSandboxViewerToken(String roomName) async {
  final url = Uri.parse('$sandboxApiUrl/$roomName/livestream-viewer-token');
  final response = await http.get(url);
  if (response.statusCode != 200) {
    throw Exception('The Sandbox API returned ${response.statusCode}');
  }
  return jsonDecode(response.body)['token'] as String;
}
// docs:end sandbox-tokens

// docs:start publish
Future<PublishLivestreamResult> goLive(
  MediaStream media,
  String streamerToken,
) {
  return publishLivestream(
    media,
    url: Uri.parse('https://fishjam.io/api/v1/live/api/whip'),
    token: streamerToken,
  );
}
// docs:end publish

Future<void> stop(PublishLivestreamResult livestream) async {
  // docs:start stop
  await livestream.stopPublishing();
  // docs:end stop
}

// docs:start watch
class LivestreamPlayer extends StatefulWidget {
  const LivestreamPlayer({super.key, required this.viewerToken});

  final String viewerToken;

  @override
  State<LivestreamPlayer> createState() => _LivestreamPlayerState();
}

class _LivestreamPlayerState extends State<LivestreamPlayer> {
  ReceiveLivestreamResult? _livestream;

  @override
  void initState() {
    super.initState();
    _watch();
  }

  Future<void> _watch() async {
    try {
      final livestream = await receiveLivestream(
        url: Uri.parse('https://fishjam.io/api/v1/live/api/whep'),
        token: widget.viewerToken,
      );
      if (mounted) {
        setState(() => _livestream = livestream);
      } else {
        await livestream.stop();
      }
    } on LivestreamException catch (e) {
      debugPrint("Couldn't play the livestream: ${e.error.name}");
    }
  }

  @override
  void dispose() {
    _livestream?.stop();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final livestream = _livestream;
    if (livestream == null) return const Text('Connecting…');
    return RTCView(mediaStream: livestream.stream);
  }
}
// docs:end watch

Future<ReceiveLivestreamResult> watchPublic(String roomId) async {
  // docs:start watch-public
  final livestream = await receiveLivestream(
    url: Uri.parse('https://fishjam.io/api/v1/live/api/whep/$roomId'),
  );
  // docs:end watch-public
  return livestream;
}
