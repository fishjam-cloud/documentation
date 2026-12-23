// docs:start chat
import 'dart:async';

// docs:end chat
// docs:start message
import 'dart:convert';
import 'dart:typed_data';
// docs:end message

import 'package:fishjam_client/fishjam_client.dart';
import 'package:flutter/material.dart';

// docs:start message

class ChatMessage {
  const ChatMessage({required this.author, required this.text});

  factory ChatMessage.fromBytes(Uint8List bytes) {
    final json = jsonDecode(utf8.decode(bytes)) as Map<String, dynamic>;
    return ChatMessage(
      author: json['author'] as String,
      text: json['text'] as String,
    );
  }

  final String author;
  final String text;

  Uint8List toBytes() =>
      utf8.encode(jsonEncode({'author': author, 'text': text}));
}
// docs:end message

// docs:start chat
class ChatView extends StatefulWidget {
  const ChatView({super.key, required this.client, required this.author});

  final FishjamClient client;
  final String author;

  @override
  State<ChatView> createState() => _ChatViewState();
}

class _ChatViewState extends State<ChatView> {
  final _input = TextEditingController();
  final _messages = <ChatMessage>[];
  late final StreamSubscription<FishjamEvent> _events;
  late final StreamSubscription<Uint8List> _data;

  @override
  void initState() {
    super.initState();
    _data = widget.client.dataStream(reliable: true).listen((bytes) {
      setState(() => _messages.add(ChatMessage.fromBytes(bytes)));
    });
    _events = widget.client.events.listen((event) {
      if (event is Reconnected) _openChannels();
      setState(() {});
    });
    _openChannels();
  }

  Future<void> _openChannels() async {
    try {
      await widget.client.createDataChannels();
    } catch (e) {
      debugPrint("Couldn't open the data channels: $e");
    }
  }

  @override
  void dispose() {
    _events.cancel();
    _data.cancel();
    _input.dispose();
    super.dispose();
  }

  void _send() {
    final message = ChatMessage(author: widget.author, text: _input.text);
    widget.client.publishData(message.toBytes(), reliable: true);
    setState(() => _messages.add(message));
    _input.clear();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Expanded(
          child: ListView(
            children: [
              for (final message in _messages)
                Text('${message.author}: ${message.text}'),
            ],
          ),
        ),
        TextField(controller: _input),
        FilledButton(
          onPressed: widget.client.dataChannelsReady ? _send : null,
          child: const Text('Send'),
        ),
      ],
    );
  }
}
// docs:end chat
