import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../main.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final emailCtrl = TextEditingController();
  final passCtrl = TextEditingController();
  String error = '';
  bool loading = false;

  Future<void> login() async {
    setState(() { loading = true; error = ''; });
    try {
      await ApiService.login(emailCtrl.text, passCtrl.text);
      if (mounted) Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => const HomeScreen()));
    } catch (e) {
      setState(() { error = 'Email o contraseña incorrectos'; });
    }
    setState(() { loading = false; });
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: Colors.white,
    body: SafeArea(child: Padding(padding: const EdgeInsets.all(24), child: Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Container(width: 64, height: 64, decoration: BoxDecoration(color: const Color(0xFF4F46E5), borderRadius: BorderRadius.circular(16)),
          child: const Icon(Icons.bolt, color: Colors.white, size: 36)),
        const SizedBox(height: 12),
        const Text('SkillSwap', style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold, color: Color(0xFF4F46E5))),
        const SizedBox(height: 4),
        const Text('Intercambia habilidades', style: TextStyle(color: Colors.grey)),
        const SizedBox(height: 40),
        TextField(controller: emailCtrl,
          decoration: InputDecoration(labelText: 'Email', prefixIcon: const Icon(Icons.email_outlined),
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(12))),
          keyboardType: TextInputType.emailAddress),
        const SizedBox(height: 14),
        TextField(controller: passCtrl, obscureText: true,
          decoration: InputDecoration(labelText: 'Contraseña', prefixIcon: const Icon(Icons.lock_outline),
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(12))),
          onSubmitted: (_) => login()),
        const SizedBox(height: 24),
        if (error.isNotEmpty) Padding(padding: const EdgeInsets.only(bottom: 12),
          child: Text(error, style: const TextStyle(color: Colors.red, fontSize: 13))),
        SizedBox(width: double.infinity, height: 50,
          child: ElevatedButton(onPressed: loading ? null : login,
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF4F46E5), foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
            child: loading ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
              : const Text('Iniciar sesión', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)))),
      ],
    ))),
  );
}
