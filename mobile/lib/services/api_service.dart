import 'dart:convert';
import 'package:http/http.dart' as http;

const String baseUrl = 'https://special-computing-machine-4jq99xwqg6x53jjp7-8080.app.github.dev/api';

class ApiService {
  static String? _token;
  static int? _userId;
  static String? _userName;

  static int? get userId => _userId;
  static String? get userName => _userName;

  static Map<String, String> get _headers => {
    'Content-Type': 'application/json',
    if (_token != null) 'Authorization': 'Bearer $_token',
  };

  static Future<Map<String, dynamic>> login(String email, String password) async {
    final res = await http.post(Uri.parse('$baseUrl/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'email': email, 'password': password}));
    if (res.statusCode == 200) {
      final data = jsonDecode(res.body);
      _token = data['token'];
      final users = await getUsers();
      final user = users.firstWhere((u) => u['email'] == email);
      _userId = user['id'];
      _userName = data['name'];
      return data;
    }
    throw Exception('Login fallido');
  }

  static Future<List<dynamic>> getUsers() async {
    final res = await http.get(Uri.parse('$baseUrl/users'), headers: _headers);
    return jsonDecode(res.body);
  }

  static Future<List<dynamic>> getMatches(int userId) async {
    final res = await http.get(Uri.parse('$baseUrl/matches/suggest/$userId'), headers: _headers);
    return jsonDecode(res.body);
  }

  static Future<Map<String, dynamic>> likeUser(int fromId, int toId) async {
    final res = await http.post(Uri.parse('$baseUrl/likes/$fromId/like/$toId'), headers: _headers);
    return jsonDecode(res.body);
  }

  static Future<void> passUser(int fromId, int toId) async {
    await http.post(Uri.parse('$baseUrl/likes/$fromId/pass/$toId'), headers: _headers);
  }

  static Future<List<dynamic>> getMutualMatches(int userId) async {
    final res = await http.get(Uri.parse('$baseUrl/likes/$userId/matches'), headers: _headers);
    return jsonDecode(res.body);
  }

  static Future<List<dynamic>> getConversation(int userId1, int userId2) async {
    final res = await http.get(Uri.parse('$baseUrl/messages/conversation/$userId1/$userId2'), headers: _headers);
    return jsonDecode(res.body);
  }

  static Future<void> sendMessage(int senderId, int receiverId, String content) async {
    await http.post(Uri.parse('$baseUrl/messages/send'),
      headers: _headers,
      body: jsonEncode({'senderId': senderId, 'receiverId': receiverId, 'content': content}));
  }

  static Future<Map<String, dynamic>> getUserById(int id) async {
    final res = await http.get(Uri.parse('$baseUrl/users/$id'), headers: _headers);
    return jsonDecode(res.body);
  }

  static Future<Map<String, dynamic>> updateProfile(int id, Map<String, dynamic> data) async {
    final res = await http.put(Uri.parse('$baseUrl/users/$id'),
      headers: _headers, body: jsonEncode(data));
    return jsonDecode(res.body);
  }

  static Future<List<dynamic>> getSkills() async {
    final res = await http.get(Uri.parse('$baseUrl/skills'), headers: _headers);
    return jsonDecode(res.body);
  }
}
