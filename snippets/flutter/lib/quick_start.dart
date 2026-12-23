// docs:start imports
import 'dart:convert';

import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

const fishjamId = 'your-fishjam-id';
const sandboxApiUrl = 'your-sandbox-api-url';
// docs:end imports

// docs:start peer-token
Future<String> getSandboxPeerToken({
  required String roomName,
  required String peerName,
}) async {
  final url = Uri.parse(sandboxApiUrl)
      .replace(queryParameters: {'roomName': roomName, 'peerName': peerName});
  final response = await http.get(url);
  if (response.statusCode != 200) {
    throw Exception('The Sandbox API returned ${response.statusCode}');
  }
  return jsonDecode(response.body)['peerToken'] as String;
}
// docs:end peer-token

// docs:start call-screen
void main() => runApp(const MaterialApp(home: CallScreen()));

class CallScreen extends StatefulWidget {
  const CallScreen({super.key});

  @override
  State<CallScreen> createState() => _CallScreenState();
}

class _CallScreenState extends State<CallScreen> {
  final _client = FishjamClient();
  MediaStream? _media;
  bool _joining = false;

  // docs:stub You'll fill this in next.
  // docs:start join
  Future<void> _join() async {
    setState(() => _joining = true);
    try {
      final peerToken = await getSandboxPeerToken(
        roomName: 'quick-start',
        peerName: 'user-${DateTime.now().millisecondsSinceEpoch}',
      );

      _stopDevices();
      final media = await navigator.mediaDevices.getUserMedia({
        'audio': true,
        'video': {'facingMode': 'user'},
      });
      _media = media;

      await _client.connect(url: fishjamUrlFromId(fishjamId), token: peerToken);
      await _client.addTrack(
        media.getVideoTracks().first,
        metadata: const TrackMetadata(type: TrackType.camera),
      );
      await _client.addTrack(
        media.getAudioTracks().first,
        metadata: const TrackMetadata(type: TrackType.microphone),
      );
    } catch (e) {
      debugPrint("Couldn't join the room: $e");
      await _client.leave();
      _stopDevices();
    }
    if (mounted) setState(() => _joining = false);
  }
  // docs:end join

  Future<void> _leave() async {
    await _client.leave();
    setState(_stopDevices);
  }

  void _stopDevices() {
    for (final track in _media?.getTracks() ?? <MediaStreamTrack>[]) {
      track.stop();
    }
    _media = null;
  }

  @override
  void dispose() {
    _stopDevices();
    _client.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: StreamBuilder(
          stream: _client.events,
          builder: (context, _) {
            final inRoom =
                _client.status == ConnectionStatus.joined ||
                _client.status == ConnectionStatus.reconnecting;
            return ListView(
              children: [
                StatusText(status: _client.status),
                FilledButton(
                  onPressed: _joining ? null : (inRoom ? _leave : _join),
                  child: Text(inRoom ? 'Leave the room' : 'Join the room'),
                ),
                if (_media != null)
                  SizedBox(
                    height: 240,
                    child: RTCView(mediaStream: _media, mirror: true),
                  ),
                for (final peer in _client.remotePeers.values)
                  for (final track in peer.tracks.values)
                    if (track.metadata?.type == TrackType.camera)
                      SizedBox(
                        height: 240,
                        child: RTCView(mediaStream: track.stream),
                      ),
              ],
            );
          },
        ),
      ),
    );
  }
}
// docs:end call-screen

// docs:start status-text
class StatusText extends StatelessWidget {
  const StatusText({super.key, required this.status});

  final ConnectionStatus status;

  @override
  Widget build(BuildContext context) {
    return Text(switch (status) {
      ConnectionStatus.idle || ConnectionStatus.disconnected => 'Not connected',
      ConnectionStatus.connecting ||
      ConnectionStatus.authenticated => 'Connecting…',
      ConnectionStatus.joined => 'Connected',
      ConnectionStatus.reconnecting => 'Reconnecting…',
    });
  }
}
// docs:end status-text
