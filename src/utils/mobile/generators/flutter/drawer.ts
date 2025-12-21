import { MobileAppSpec } from '../../../../types/mobile';

export function generateFlutterDrawer(spec: MobileAppSpec): string {
  const menuItems = spec.models.map(model => {
    return `          ListTile(
            leading: const Icon(Icons.list),
            title: Text('${model.description}'),
            onTap: () {
              Navigator.pop(context);
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (_) => ${model.name}ListScreen(),
                ),
              );
            },
          ),`;
  }).join('\n');

  return `import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/auth_service.dart';
${spec.models.map(m => `import '../screens/${m.name.toLowerCase()}_list_screen.dart';`).join('\n')}

class AppDrawer extends StatelessWidget {
  const AppDrawer({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = Provider.of<AuthService>(context);

    return Drawer(
      child: ListView(
        padding: EdgeInsets.zero,
        children: [
          DrawerHeader(
            decoration: BoxDecoration(
              color: Theme.of(context).primaryColor,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const CircleAvatar(
                  radius: 30,
                  child: Icon(Icons.person, size: 30),
                ),
                const SizedBox(height: 10),
                Text(
                  authService.username ?? 'User',
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          ),
${menuItems}
          const Divider(),
          ListTile(
            leading: const Icon(Icons.logout),
            title: const Text('Logout'),
            onTap: () {
              authService.logout();
              Navigator.pop(context);
            },
          ),
        ],
      ),
    );
  }
}`;
}
