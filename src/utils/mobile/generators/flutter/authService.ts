import { MobileAppSpec } from '../../../../types/mobile';

export function generateFlutterAuthService(_spec: MobileAppSpec): string {
  return `import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'odoo_client.dart';

class AuthService extends ChangeNotifier {
  final OdooClient _client = OdooClient();
  bool _isAuthenticated = false;
  bool _isLoading = true;
  String? _username;

  bool get isAuthenticated => _isAuthenticated;
  bool get isLoading => _isLoading;
  String? get username => _username;

  AuthService() {
    _checkAuth();
  }

  Future<void> _checkAuth() async {
    _isAuthenticated = await _client.loadCredentials();
    if (_isAuthenticated) {
      final prefs = await SharedPreferences.getInstance();
      _username = prefs.getString('username');
    }
    _isLoading = false;
    notifyListeners();
  }

  Future<void> login(String username, String password) async {
    try {
      await _client.authenticate(username, password);
      _username = username;
      _isAuthenticated = true;
      notifyListeners();
    } catch (e) {
      rethrow;
    }
  }

  Future<void> logout() async {
    await _client.logout();
    _isAuthenticated = false;
    _username = null;
    notifyListeners();
  }
}`;
}
