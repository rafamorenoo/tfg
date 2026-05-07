import 'package:flutter/material.dart';
import 'screens/login_screen.dart';
import 'screens/matches_screen.dart';
import 'screens/mutual_matches_screen.dart';
import 'screens/profile_screen.dart';
import 'services/api_service.dart';

void main() { runApp(const SkillSwapApp()); }

class SkillSwapApp extends StatelessWidget {
  const SkillSwapApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'SkillSwap', debugShowCheckedModeBanner: false,
    theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF4F46E5)), useMaterial3: true),
    home: const LoginScreen(),
  );
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _tab = 0;
  final screens = const [MatchesScreen(), MutualMatchesScreen(), ProfileScreen()];

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      backgroundColor: Colors.white, elevation: 0.5,
      title: const Row(children: [
        Icon(Icons.bolt, color: Color(0xFF4F46E5), size: 24),
        SizedBox(width: 6),
        Text('SkillSwap', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: Colors.black)),
      ]),
      actions: [
        Padding(padding: const EdgeInsets.only(right: 16),
          child: Row(children: [
            CircleAvatar(radius: 16, backgroundColor: const Color(0xFF4F46E5),
              child: Text((ApiService.userName ?? 'U')[0].toUpperCase(),
                style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13))),
            const SizedBox(width: 6),
            Text(ApiService.userName ?? '', style: const TextStyle(fontSize: 13, color: Colors.black87)),
          ])),
      ],
    ),
    body: screens[_tab],
    bottomNavigationBar: NavigationBar(
      selectedIndex: _tab,
      onDestinationSelected: (i) => setState(() => _tab = i),
      backgroundColor: Colors.white,
      indicatorColor: const Color(0xFFEDE9FE),
      destinations: const [
        NavigationDestination(icon: Icon(Icons.explore_outlined), selectedIcon: Icon(Icons.explore, color: Color(0xFF4F46E5)), label: 'Matches'),
        NavigationDestination(icon: Icon(Icons.favorite_outline), selectedIcon: Icon(Icons.favorite, color: Color(0xFF4F46E5)), label: 'Conexiones'),
        NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person, color: Color(0xFF4F46E5)), label: 'Perfil'),
      ],
    ),
  );
}
