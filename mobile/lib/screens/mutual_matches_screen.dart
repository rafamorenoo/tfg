import 'package:flutter/material.dart';
import '../services/api_service.dart';
import 'chat_screen.dart';

class MutualMatchesScreen extends StatefulWidget {
  const MutualMatchesScreen({super.key});
  @override State<MutualMatchesScreen> createState() => _MutualMatchesScreenState();
}

class _MutualMatchesScreenState extends State<MutualMatchesScreen> {
  List<dynamic> matches = [];
  bool loading = true;

  @override
  void initState() { super.initState(); loadMatches(); }

  Future<void> loadMatches() async {
    final data = await ApiService.getMutualMatches(ApiService.userId!);
    setState(() { matches = data; loading = false; });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF9FAFB),
      body: loading
        ? const Center(child: CircularProgressIndicator(color: Color(0xFF4F46E5)))
        : matches.isEmpty
          ? Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
              const Text('💝', style: TextStyle(fontSize: 56)),
              const SizedBox(height: 16),
              const Text('Aún no tienes matches mutuos', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              const Text('¡Sigue explorando en Matches!', style: TextStyle(color: Colors.grey)),
            ]))
          : ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: matches.length,
              itemBuilder: (ctx, i) {
                final m = matches[i];
                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16),
                    boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.05), blurRadius: 8)]),
                  child: ListTile(
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    leading: CircleAvatar(radius: 24, backgroundColor: const Color(0xFF4F46E5),
                      child: Text(m['name'][0].toUpperCase(), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 18))),
                    title: Text(m['name'], style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 16)),
                    subtitle: Text('${m['bio'] ?? ''} · ${m['location'] ?? ''}', style: const TextStyle(color: Colors.grey, fontSize: 13)),
                    trailing: ElevatedButton.icon(
                      onPressed: () => Navigator.push(context, MaterialPageRoute(
                        builder: (_) => ChatScreen(otherUserId: m['userId'], otherName: m['name']))),
                      icon: const Icon(Icons.chat_bubble_outline, size: 16),
                      label: const Text('Chat'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF4F46E5), foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6)),
                    ),
                  ),
                );
              }),
    );
  }
}
