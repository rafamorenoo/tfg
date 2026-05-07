import 'package:flutter/material.dart';
import '../services/api_service.dart';
import 'chat_screen.dart';

class MatchesScreen extends StatefulWidget {
  const MatchesScreen({super.key});
  @override State<MatchesScreen> createState() => _MatchesScreenState();
}

class _MatchesScreenState extends State<MatchesScreen> with SingleTickerProviderStateMixin {
  List<dynamic> matches = [];
  int index = 0;
  bool loading = true;
  String? matchAlert;
  late AnimationController _ctrl;
  late Animation<double> _scale;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(vsync: this, duration: const Duration(milliseconds: 200));
    _scale = Tween(begin: 1.0, end: 0.95).animate(_ctrl);
    loadMatches();
  }

  @override void dispose() { _ctrl.dispose(); super.dispose(); }

  Future<void> loadMatches() async {
    final data = await ApiService.getMatches(ApiService.userId!);
    setState(() { matches = data; loading = false; });
  }

  Future<void> handleLike() async {
    final current = matches[index];
    final res = await ApiService.likeUser(ApiService.userId!, current['userId']);
    if (res['match'] == true) {
      setState(() { matchAlert = '¡Match con ${current['name']}!'; });
      await Future.delayed(const Duration(seconds: 2));
      setState(() { matchAlert = null; });
    }
    setState(() { index++; });
  }

  void handlePass() {
    ApiService.passUser(ApiService.userId!, matches[index]['userId']);
    setState(() { index++; });
  }

  Color scoreColor(double s) => s >= 70 ? Colors.green : s >= 50 ? Colors.orange : Colors.grey;

  @override
  Widget build(BuildContext context) {
    if (loading) return const Scaffold(body: Center(child: CircularProgressIndicator(color: Color(0xFF4F46E5))));

    if (index >= matches.length) return Scaffold(
      backgroundColor: const Color(0xFFF9FAFB),
      body: Center(child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
        const Text('🎉', style: TextStyle(fontSize: 64)),
        const SizedBox(height: 16),
        const Text('¡Has visto todos los matches!', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
        const SizedBox(height: 8),
        const Text('Vuelve más tarde para ver nuevos', style: TextStyle(color: Colors.grey)),
        const SizedBox(height: 24),
        ElevatedButton(
          onPressed: () => setState(() { index = 0; }),
          style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF4F46E5), foregroundColor: Colors.white, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
          child: const Text('Ver de nuevo'),
        ),
      ])),
    );

    final current = matches[index];
    final score = (current['compatibilityScore'] as num).toDouble();

    return Scaffold(
      backgroundColor: const Color(0xFFF9FAFB),
      body: SafeArea(child: Column(children: [
        if (matchAlert != null)
          Container(
            width: double.infinity, margin: const EdgeInsets.all(16),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(gradient: const LinearGradient(colors: [Color(0xFF4F46E5), Color(0xFF7C3AED)]), borderRadius: BorderRadius.circular(16)),
            child: Text('🎉 $matchAlert', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 16), textAlign: TextAlign.center),
          ),
        Padding(padding: const EdgeInsets.fromLTRB(20, 16, 20, 0), child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Tus matches', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
              Text('Sugeridos por IA', style: TextStyle(color: Colors.grey, fontSize: 12)),
            ]),
            Container(padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(color: Colors.grey.shade200, borderRadius: BorderRadius.circular(20)),
              child: Text('${index + 1} / ${matches.length}', style: const TextStyle(fontSize: 13, color: Colors.grey))),
          ],
        )),
        const SizedBox(height: 16),
        Expanded(child: Padding(padding: const EdgeInsets.symmetric(horizontal: 20),
          child: ScaleTransition(scale: _scale, child: Container(
            width: double.infinity,
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24),
              boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.08), blurRadius: 24, offset: const Offset(0, 4))]),
            child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
              CircleAvatar(radius: 48, backgroundColor: const Color(0xFF4F46E5),
                child: Text(current['name'][0].toUpperCase(), style: const TextStyle(color: Colors.white, fontSize: 36, fontWeight: FontWeight.bold))),
              const SizedBox(height: 16),
              Text(current['name'], style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
              const SizedBox(height: 4),
              Text('${current['bio'] ?? ''} · 📍${current['location'] ?? ''}',
                style: const TextStyle(color: Colors.grey, fontSize: 14)),
              const SizedBox(height: 12),
              Container(padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                decoration: BoxDecoration(color: scoreColor(score).withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(20), border: Border.all(color: scoreColor(score).withValues(alpha: 0.3))),
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  Text(score.toInt().toString(), style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: scoreColor(score))),
                  Text(' / 100', style: TextStyle(color: scoreColor(score), fontSize: 13)),
                ])),
              const SizedBox(height: 12),
              Padding(padding: const EdgeInsets.symmetric(horizontal: 24),
                child: Text('"${current['explanation']}"',
                  style: const TextStyle(color: Color(0xFF4B5563), fontSize: 13, fontStyle: FontStyle.italic),
                  textAlign: TextAlign.center)),
            ]),
          )),
        )),
        Padding(padding: const EdgeInsets.all(28), child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            _actionBtn(Icons.close, Colors.red.shade200, handlePass, 56),
            const SizedBox(width: 20),
            _actionBtn(Icons.chat_bubble_outline, Colors.blue.shade200, () => Navigator.push(context, MaterialPageRoute(builder: (_) => ChatScreen(otherUserId: current['userId'], otherName: current['name']))), 44),
            const SizedBox(width: 20),
            _actionBtn(Icons.favorite, Colors.green.shade200, handleLike, 56),
          ],
        )),
      ])),
    );
  }

  Widget _actionBtn(IconData icon, Color color, VoidCallback onTap, double size) {
    return GestureDetector(onTap: onTap, child: Container(
      width: size, height: size,
      decoration: BoxDecoration(shape: BoxShape.circle, color: Colors.white,
        border: Border.all(color: color, width: 1.5),
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.08), blurRadius: 8)]),
      child: Icon(icon, color: color.withValues(alpha: 0.8), size: size * 0.45),
    ));
  }
}
