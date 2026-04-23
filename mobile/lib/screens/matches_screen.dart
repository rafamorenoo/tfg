import 'package:flutter/material.dart';
import '../services/api_service.dart';

class MatchesScreen extends StatefulWidget {
  final int userId;
  final String userName;
  const MatchesScreen({super.key, required this.userId, required this.userName});
  @override
  State<MatchesScreen> createState() => _MatchesScreenState();
}

class _MatchesScreenState extends State<MatchesScreen> {
  List<dynamic> matches = [];
  bool loading = true;

  @override
  void initState() {
    super.initState();
    loadMatches();
  }

  Future<void> loadMatches() async {
    final data = await ApiService.getMatches(widget.userId);
    setState(() { matches = data; loading = false; });
  }

  Color scoreColor(double score) {
    if (score >= 70) return Colors.green;
    if (score >= 60) return Colors.orange;
    return Colors.grey;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Row(children: [Icon(Icons.bolt, color: Colors.white), SizedBox(width: 8), Text('SkillSwap', style: TextStyle(color: Colors.white))]),
        backgroundColor: const Color(0xFF4F46E5),
        actions: [Padding(padding: const EdgeInsets.all(8), child: Center(child: Text('Hola, ${widget.userName}', style: const TextStyle(color: Colors.white70))))],
      ),
      body: loading
        ? const Center(child: CircularProgressIndicator(color: Color(0xFF4F46E5)))
        : RefreshIndicator(
            onRefresh: loadMatches,
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: matches.length,
              itemBuilder: (ctx, i) {
                final m = matches[i];
                final score = (m['compatibilityScore'] as num).toDouble();
                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Row(
                      children: [
                        CircleAvatar(
                          backgroundColor: const Color(0xFFEDE9FE),
                          child: Text('${i+1}', style: const TextStyle(color: Color(0xFF4F46E5), fontWeight: FontWeight.bold)),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(m['name'] ?? '', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                              Text('${m['bio']} · ${m['location']}', style: const TextStyle(color: Colors.grey, fontSize: 13)),
                              const SizedBox(height: 4),
                              Text(m['explanation'] ?? '', style: const TextStyle(fontSize: 12, fontStyle: FontStyle.italic)),
                            ],
                          ),
                        ),
                        Column(
                          children: [
                            Text('${score.toInt()}', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: scoreColor(score))),
                            const Text('/100', style: TextStyle(fontSize: 11, color: Colors.grey)),
                          ],
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
    );
  }
}
