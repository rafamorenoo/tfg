import 'package:flutter/material.dart';
import '../services/api_service.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});
  @override State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  Map<String, dynamic>? profile;
  List<dynamic> allSkills = [];
  final nameCtrl = TextEditingController();
  final bioCtrl = TextEditingController();
  final locationCtrl = TextEditingController();
  Set<int> offeredIds = {};
  Set<int> wantedIds = {};
  bool saving = false;
  String msg = '';

  @override
  void initState() { super.initState(); loadProfile(); }

  Future<void> loadProfile() async {
    final p = await ApiService.getUserById(ApiService.userId!);
    final s = await ApiService.getSkills();
    setState(() {
      profile = p;
      allSkills = s;
      nameCtrl.text = p['name'] ?? '';
      bioCtrl.text = p['bio'] ?? '';
      locationCtrl.text = p['location'] ?? '';
      offeredIds = Set<int>.from((p['offeredSkills'] as List).map((s) => s['id']));
      wantedIds = Set<int>.from((p['wantedSkills'] as List).map((s) => s['id']));
    });
  }

  Future<void> save() async {
    setState(() { saving = true; });
    await ApiService.updateProfile(ApiService.userId!, {
      'name': nameCtrl.text, 'bio': bioCtrl.text, 'location': locationCtrl.text,
      'offeredSkillIds': offeredIds.toList(), 'wantedSkillIds': wantedIds.toList(),
    });
    setState(() { saving = false; msg = '✓ Perfil actualizado'; });
    await Future.delayed(const Duration(seconds: 2));
    setState(() { msg = ''; });
  }

  Widget skillChip(dynamic skill, String type) {
    final id = skill['id'] as int;
    final selected = type == 'offered' ? offeredIds.contains(id) : wantedIds.contains(id);
    final color = type == 'offered' ? Colors.green : Colors.purple;
    return GestureDetector(
      onTap: () => setState(() {
        if (type == 'offered') { selected ? offeredIds.remove(id) : offeredIds.add(id); }
        else { selected ? wantedIds.remove(id) : wantedIds.add(id); }
      }),
      child: Container(
        margin: const EdgeInsets.only(right: 8, bottom: 8),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        decoration: BoxDecoration(
          color: selected ? color.withValues(alpha: 0.1) : Colors.grey.shade100,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: selected ? color : Colors.grey.shade300, width: 1.5)),
        child: Text(selected ? '✓ ${skill['name']}' : skill['name'],
          style: TextStyle(color: selected ? color : Colors.grey, fontWeight: selected ? FontWeight.w600 : FontWeight.normal, fontSize: 13)),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (profile == null) return const Center(child: CircularProgressIndicator(color: Color(0xFF4F46E5)));
    return SingleChildScrollView(padding: const EdgeInsets.all(16), child: Column(children: [
      Container(padding: const EdgeInsets.all(20), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16),
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.05), blurRadius: 8)]),
        child: Column(children: [
          CircleAvatar(radius: 40, backgroundColor: const Color(0xFF4F46E5),
            child: Text((nameCtrl.text.isNotEmpty ? nameCtrl.text[0] : 'U').toUpperCase(),
              style: const TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.bold))),
          const SizedBox(height: 16),
          _field(nameCtrl, 'Nombre'),
          const SizedBox(height: 10),
          _field(bioCtrl, 'Bio'),
          const SizedBox(height: 10),
          _field(locationCtrl, 'Ciudad'),
        ])),
      const SizedBox(height: 12),
      _skillSection('Habilidades que ofreces', 'offered'),
      const SizedBox(height: 12),
      _skillSection('Habilidades que buscas', 'wanted'),
      const SizedBox(height: 16),
      if (msg.isNotEmpty) Container(
        width: double.infinity, padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(color: Colors.green.shade50, borderRadius: BorderRadius.circular(10),
          border: Border.all(color: Colors.green.shade200)),
        child: Text(msg, style: TextStyle(color: Colors.green.shade700), textAlign: TextAlign.center)),
      if (msg.isNotEmpty) const SizedBox(height: 12),
      SizedBox(width: double.infinity, height: 50,
        child: ElevatedButton(onPressed: saving ? null : save,
          style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF4F46E5), foregroundColor: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
          child: saving ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
            : const Text('Guardar cambios', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)))),
    ]));
  }

  Widget _field(TextEditingController c, String label) => TextField(controller: c,
    decoration: InputDecoration(labelText: label, border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12)));

  Widget _skillSection(String title, String type) => Container(
    padding: const EdgeInsets.all(16), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16),
      boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.05), blurRadius: 8)]),
    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(title, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15)),
      const SizedBox(height: 10),
      Wrap(children: allSkills.map((s) => skillChip(s, type)).toList()),
    ]));
}
