import 'dart:convert';
import 'package:http/http.dart' as http;

const String baseUrl = 'https://special-computing-machine-4jq99xwqg6x53jjp7-8080.app.github.dev/api';

class ApiService {
  static String? _token;

  static Future<Map<String, dynamic>> login(String email, String password) async {
    final res = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'email': email, 'password': password}),
    );
    if (res.statusCode == 200) {
      final data = jsonDecode(res.body);
      _token = data['token'];
      return data;
    }
    throw Exception('Login fallido');
  }

  static Future<List<dynamic>> getUsers() async {
    final res = await http.get(
      Uri.parse('$baseUrl/users'),
      headers: {'Authorization': 'Bearer $_token'},
    );
    return jsonDecode(res.body);
  }

  static Future<List<dynamic>> getMatches(int userId) async {
    final res = await http.get(
      Uri.parse('$baseUrl/matches/suggest/$userId'),
      headers: {'Authorization': 'Bearer $_token'},
    );
    return jsonDecode(res.body);
  }
}
