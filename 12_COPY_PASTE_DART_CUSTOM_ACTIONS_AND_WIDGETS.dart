import 'package:video_player/video_player.dart';
import 'package:flutter/material.dart';

/* 
 * 1. Adaptive Video Node (HLS Support)
 * Use for Reels. Handles unmounting explicitly.
 */
class AdaptiveVideoNode extends StatefulWidget {
  final String url;
  const AdaptiveVideoNode({Key? key, required this.url}) : super(key: key);
  @override
  _AdaptiveVideoNodeState createState() => _AdaptiveVideoNodeState();
}

class _AdaptiveVideoNodeState extends State<AdaptiveVideoNode> {
  late VideoPlayerController _controller;
  @override
  void initState() {
    super.initState();
    _controller = VideoPlayerController.network(widget.url)
      ..initialize().then((_) => setState(() {}));
  }
  @override
  void dispose() {
    _controller.dispose(); // CRITICAL: Hardware Recovery Protocol
    super.dispose();
  }
  @override
  Widget build(BuildContext context) {
    return _controller.value.isInitialized
        ? VideoPlayer(_controller)
        : Center(child: CircularProgressIndicator());
  }
}