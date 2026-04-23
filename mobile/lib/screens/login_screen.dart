import 'package:flutter/material.dart';
import '../services/api_service.dart';
import 'matches_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final emailCtrl = TextEditingController();
  final passCtrl = TextEditingController();
  String error = '';
  bool loading = false;
  int? userId;

  Future<void> login() async {
    setState(() { loading = true; error = ''; });
    try {
      final data = await ApiService.login(emailCtrl.text, passCtrl.text);
      final users = await ApiService.getUsers();
      final user = users.firstWhere((u) => u['email'] == emailCtrl.text);
      if (mounted) {
        Navigator.pushReplacement(context, MaterialPageRoute(
          builder: (_) => MatchesScreen(userId: user['id'], userName: data['name']),
        ));
      }
    } catch (e) {
      setState(() { error = 'Email o contraseña incorrectos'; });
    }
    setState(() { loading = false; });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.bolt, size: 56, color: Color(0xFF4F46E5)),
              const SizedBox(height: 8),
              const Text('SkillSwap', style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold, color: Color(0xFF4F46E5))),
              const SizedBox(height: 8),
              const Text('Intercambia habilidades', style: TextStyle(color: Colors.grey)),
              const SizedBox(height: 40),
              TextField(
                controller: emailCtrl,
                decoration: InputDecoration(labelText: 'Email', border: OutlineInputBorder(borderRadius: BorderRadius.circular(8))),
                keyboardType: TextInputType.emailAddress,
              ),
              const SizedBox(height: 16),
              TextField(
                controller: passCtrl,
                decoration: InputDecoration(labelText: 'Contraseña', border: OutlineInputBorder(borderRadius: BorderRadius.circular(8))),
                obscureText: true,
              ),
              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity,
                height: 48,
                child: ElevatedButton(
                  onPressed: loading ? null : login,
                  style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF4F46E5), foregroundColor: Colors.white, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8))),
                  child: loading ? const CircularProgressIndicator(color: Colors.white) : const Text('Iniciar sesión', style: TextStyle(fontSize: 16)),
                ),
              ),
              if (error.isNotEmpty) ...[
                const SizedBox(height: 16),
                Text(error, style: const TextStyle(color: Colors.red)),
              ]
            ],
          ),
        ),
      ),
    );
  }
}
