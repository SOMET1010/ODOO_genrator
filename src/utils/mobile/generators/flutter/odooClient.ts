import { MobileAppSpec } from '../../../../types/mobile';

export function generateFlutterOdooClient(spec: MobileAppSpec): string {
  return `import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

const String odooUrl = '${spec.odooUrl}';
const String odooDb = '${spec.odooDatabase}';

class OdooClient {
  int? _uid;
  String? _sessionId;

  Future<Map<String, dynamic>> authenticate(String username, String password) async {
    final response = await http.post(
      Uri.parse('\\$odooUrl/web/session/authenticate'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'db': odooDb,
          'login': username,
          'password': password,
        },
      }),
    );

    final data = jsonDecode(response.body);
    if (data['error'] != null) {
      throw Exception(data['error']['data']['message']);
    }

    _uid = data['result']['uid'];
    _sessionId = response.headers['set-cookie'];

    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('uid', _uid!);
    await prefs.setString('session_id', _sessionId!);
    await prefs.setString('username', username);

    return {'uid': _uid, 'username': username};
  }

  Future<bool> loadCredentials() async {
    final prefs = await SharedPreferences.getInstance();
    _uid = prefs.getInt('uid');
    _sessionId = prefs.getString('session_id');
    return _uid != null;
  }

  Future<void> logout() async {
    _uid = null;
    _sessionId = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
  }

  Future<List<dynamic>> search(String model, [List<dynamic> domain = const []]) async {
    if (_uid == null) throw Exception('Not authenticated');

    final response = await http.post(
      Uri.parse('\\$odooUrl/web/dataset/search_read'),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': _sessionId!,
      },
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'model': model,
          'domain': domain,
          'fields': [],
          'limit': 80,
        },
      }),
    );

    final data = jsonDecode(response.body);
    return data['result']?['records'] ?? [];
  }

  Future<Map<String, dynamic>?> read(String model, int id) async {
    if (_uid == null) throw Exception('Not authenticated');

    final response = await http.post(
      Uri.parse('\\$odooUrl/web/dataset/call_kw'),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': _sessionId!,
      },
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'model': model,
          'method': 'read',
          'args': [[id]],
          'kwargs': {},
        },
      }),
    );

    final data = jsonDecode(response.body);
    final result = data['result'];
    return result != null && result.isNotEmpty ? result[0] : null;
  }

  Future<int> create(String model, Map<String, dynamic> values) async {
    if (_uid == null) throw Exception('Not authenticated');

    final response = await http.post(
      Uri.parse('\\$odooUrl/web/dataset/call_kw'),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': _sessionId!,
      },
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'model': model,
          'method': 'create',
          'args': [values],
          'kwargs': {},
        },
      }),
    );

    final data = jsonDecode(response.body);
    return data['result'];
  }

  Future<bool> update(String model, int id, Map<String, dynamic> values) async {
    if (_uid == null) throw Exception('Not authenticated');

    final response = await http.post(
      Uri.parse('\\$odooUrl/web/dataset/call_kw'),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': _sessionId!,
      },
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'model': model,
          'method': 'write',
          'args': [[id], values],
          'kwargs': {},
        },
      }),
    );

    final data = jsonDecode(response.body);
    return data['result'];
  }

  Future<bool> delete(String model, int id) async {
    if (_uid == null) throw Exception('Not authenticated');

    final response = await http.post(
      Uri.parse('\\$odooUrl/web/dataset/call_kw'),
      headers: {
        'Content-Type': 'application/json',
        'Cookie': _sessionId!,
      },
      body: jsonEncode({
        'jsonrpc': '2.0',
        'params': {
          'model': model,
          'method': 'unlink',
          'args': [[id]],
          'kwargs': {},
        },
      }),
    );

    final data = jsonDecode(response.body);
    return data['result'];
  }
}`;
}
