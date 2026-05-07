import 'package:flutter/material.dart';
import '../services/api_service.dart';

class ChatScreen extends StatefulWidget {
  final int otherUserId;
  final String otherName;
  const ChatScreen({super.key, required this.otherUserId, required this.otherName});
  @override State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  List<dynamic> messages = [];
  final ctrl = TextEditingController();
  final scroll = ScrollController();
  bool loading = true;

  @override
  void initState() {
    super.initState();
    loadMessages();
  }

  Future<void> loadMessages() async {
    final data = await ApiService.getConversation(ApiService.userId!, widget.otherUserId);
    setState(() { messages = data; loading = false; });
    WidgetsBinding.instance.addPostFrameCallback((_) => scrollToBottom());
  }

  void scrollToBottom() {
    if (scroll.hasClients) scroll.jumpTo(scroll.position.maxScrollExtent);
  }

  Future<void> send() async {
    if (ctrl.text.trim().isEmpty) return;
    final content = ctrl.text.trim();
    ctrl.clear();
    await ApiService.sendMessage(ApiService.userId!, widget.otherUserId, content);
    await loadMessages();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF0F2F5),
      appBar: AppBar(
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0.5,
        title: Row(children: [
          CircleAvatar(radius: 18, backgroundColor: const Color(0xFF4F46E5),
            child: Text(widget.otherName[0].toUpperCase(), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold))),
          const SizedBox(width: 10),
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(widget.otherName, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
            const Text('● En línea', style: TextStyle(fontSize: 11, color: Colors.green)),
          ]),
        ]),
      ),
      body: Column(children: [
        Expanded(child: loading
          ? const Center(child: CircularProgressIndicator(color: Color(0xFF4F46E5)))
          : messages.isEmpty
            ? Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                CircleAvatar(radius: 32, backgroundColor: const Color(0xFF4F46E5),
                  child: Text(widget.otherName[0].toUpperCase(), style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.bold))),
                const SizedBox(height: 12),
                Text('Empieza la conversación con ${widget.otherName}', style: const TextStyle(color: Colors.grey)),
              ]))
            : ListView.builder(
                controller: scroll,
                padding: const EdgeInsets.all(16),
                itemCount: messages.length,
                itemBuilder: (ctx, i) {
                  final m = messages[i];
                  final isMine = m['sender']['id'] == ApiService.userId;
                  return Align(
                    alignment: isMine ? Alignment.centerRight : Alignment.centerLeft,
                    child: Container(
                      margin: const EdgeInsets.only(bottom: 6),
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.7),
                      decoration: BoxDecoration(
                        color: isMine ? const Color(0xFF4F46E5) : Colors.white,
                        borderRadius: BorderRadius.only(
                          topLeft: const Radius.circular(18), topRight: const Radius.circular(18),
                          bottomLeft: Radius.circular(isMine ? 18 : 4),
                          bottomRight: Radius.circular(isMine ? 4 : 18),
                        ),
                        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.06), blurRadius: 4)],
                      ),
                      child: Text(m['content'], style: TextStyle(color: isMine ? Colors.white : Colors.black87, fontSize: 14)),
                    ),
                  );
                }),
        ),
        Container(color: Colors.white, padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
          child: Row(children: [
            Expanded(child: Container(
              decoration: BoxDecoration(color: const Color(0xFFF3F4F6), borderRadius: BorderRadius.circular(24)),
              child: TextField(controller: ctrl,
                decoration: const InputDecoration(hintText: 'Escribe un mensaje...', border: InputBorder.none, contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 10)),
                onSubmitted: (_) => send()),
            )),
            const SizedBox(width: 8),
            GestureDetector(onTap: send, child: Container(
              width: 44, height: 44,
              decoration: const BoxDecoration(color: Color(0xFF4F46E5), shape: BoxShape.circle),
              child: const Icon(Icons.send_rounded, color: Colors.white, size: 20),
            )),
          ]),
        ),
      ]),
    );
  }
}
