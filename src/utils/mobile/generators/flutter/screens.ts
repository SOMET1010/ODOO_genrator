import { MobileAppSpec } from '../../../../types/mobile';
import { OdooModel } from '../../../../types/odoo';

export function generateFlutterListScreen(_spec: MobileAppSpec, model: OdooModel): string {
  return `import 'package:flutter/material.dart';
import '../services/odoo_client.dart';
import '${model.name.toLowerCase()}_detail_screen.dart';
import '${model.name.toLowerCase()}_form_screen.dart';

class ${model.name}ListScreen extends StatefulWidget {
  const ${model.name}ListScreen({super.key});

  @override
  State<${model.name}ListScreen> createState() => _${model.name}ListScreenState();
}

class _${model.name}ListScreenState extends State<${model.name}ListScreen> {
  final OdooClient _client = OdooClient();
  List<dynamic> _records = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    try {
      final records = await _client.search('${model.tableName || model.name}');
      setState(() {
        _records = records;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error loading data: \\$e')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('${model.description}'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _loadData,
              child: ListView.builder(
                itemCount: _records.length,
                itemBuilder: (context, index) {
                  final record = _records[index];
                  return Card(
                    margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    child: ListTile(
                      title: Text(record['name']?.toString() ?? 'ID: \\${record['id']}'),
                      subtitle: record['description'] != null
                          ? Text(
                              record['description'].toString(),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            )
                          : null,
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => ${model.name}DetailScreen(id: record['id']),
                          ),
                        ).then((_) => _loadData());
                      },
                    ),
                  );
                },
              ),
            ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => const ${model.name}FormScreen(mode: FormMode.create),
            ),
          ).then((_) => _loadData());
        },
        child: const Icon(Icons.add),
      ),
    );
  }
}`;
}

export function generateFlutterDetailScreen(_spec: MobileAppSpec, model: OdooModel): string {
  const fieldWidgets = model.fields.map(field => {
    return `            _buildField('${field.label}', _record['${field.name}']?.toString() ?? 'N/A'),`;
  }).join('\n');

  return `import 'package:flutter/material.dart';
import '../services/odoo_client.dart';
import '${model.name.toLowerCase()}_form_screen.dart';

class ${model.name}DetailScreen extends StatefulWidget {
  final int id;

  const ${model.name}DetailScreen({super.key, required this.id});

  @override
  State<${model.name}DetailScreen> createState() => _${model.name}DetailScreenState();
}

class _${model.name}DetailScreenState extends State<${model.name}DetailScreen> {
  final OdooClient _client = OdooClient();
  Map<String, dynamic>? _record;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadRecord();
  }

  Future<void> _loadRecord() async {
    try {
      final record = await _client.read('${model.tableName || model.name}', widget.id);
      setState(() {
        _record = record;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error loading record: \\$e')),
        );
      }
    }
  }

  Future<void> _deleteRecord() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Confirm Delete'),
        content: const Text('Are you sure you want to delete this record?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            style: TextButton.styleFrom(foregroundColor: Colors.red),
            child: const Text('Delete'),
          ),
        ],
      ),
    );

    if (confirm == true) {
      try {
        await _client.delete('${model.tableName || model.name}', widget.id);
        if (mounted) {
          Navigator.pop(context);
        }
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Error deleting record: \\$e')),
          );
        }
      }
    }
  }

  Widget _buildField(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              color: Colors.grey,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: const TextStyle(fontSize: 16),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Details'),
        actions: [
          IconButton(
            icon: const Icon(Icons.edit),
            onPressed: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (_) => ${model.name}FormScreen(
                    mode: FormMode.edit,
                    id: widget.id,
                  ),
                ),
              ).then((_) => _loadRecord());
            },
          ),
          IconButton(
            icon: const Icon(Icons.delete),
            onPressed: _deleteRecord,
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _record == null
              ? const Center(child: Text('Record not found'))
              : SingleChildScrollView(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
${fieldWidgets}
                    ],
                  ),
                ),
    );
  }
}`;
}

export function generateFlutterFormScreen(_spec: MobileAppSpec, model: OdooModel): string {
  const controllers = model.fields
    .filter(f => !['id', 'create_date', 'write_date'].includes(f.name))
    .map(f => `  final _${f.name}Controller = TextEditingController();`)
    .join('\n');

  const formFields = model.fields
    .filter(f => !['id', 'create_date', 'write_date'].includes(f.name))
    .map(field => {
      return `            TextFormField(
              controller: _${field.name}Controller,
              decoration: const InputDecoration(
                labelText: '${field.label}',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),`;
    }).join('\n');

  return `import 'package:flutter/material.dart';
import '../services/odoo_client.dart';

enum FormMode { create, edit }

class ${model.name}FormScreen extends StatefulWidget {
  final FormMode mode;
  final int? id;

  const ${model.name}FormScreen({
    super.key,
    required this.mode,
    this.id,
  });

  @override
  State<${model.name}FormScreen> createState() => _${model.name}FormScreenState();
}

class _${model.name}FormScreenState extends State<${model.name}FormScreen> {
  final _formKey = GlobalKey<FormState>();
  final OdooClient _client = OdooClient();
${controllers}
  bool _isLoading = false;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    if (widget.mode == FormMode.edit && widget.id != null) {
      _loadRecord();
    }
  }

  Future<void> _loadRecord() async {
    setState(() => _isLoading = true);
    try {
      final record = await _client.read('${model.tableName || model.name}', widget.id!);
      if (record != null) {
${model.fields.filter(f => !['id', 'create_date', 'write_date'].includes(f.name)).map(f =>
        `        _${f.name}Controller.text = record['${f.name}']?.toString() ?? '';`
      ).join('\n')}
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error loading record: \\$e')),
        );
      }
    } finally {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _saveRecord() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isSaving = true);
    try {
      final values = {
${model.fields.filter(f => !['id', 'create_date', 'write_date'].includes(f.name)).map(f =>
        `        '${f.name}': _${f.name}Controller.text,`
      ).join('\n')}
      };

      if (widget.mode == FormMode.create) {
        await _client.create('${model.tableName || model.name}', values);
      } else {
        await _client.update('${model.tableName || model.name}', widget.id!, values);
      }

      if (mounted) {
        Navigator.pop(context);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error saving record: \\$e')),
        );
      }
    } finally {
      setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.mode == FormMode.create ? 'Create' : 'Edit'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Form(
              key: _formKey,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
${formFields}
                  const SizedBox(height: 24),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => Navigator.pop(context),
                          child: const Text('Cancel'),
                        ),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: ElevatedButton(
                          onPressed: _isSaving ? null : _saveRecord,
                          child: _isSaving
                              ? const SizedBox(
                                  height: 20,
                                  width: 20,
                                  child: CircularProgressIndicator(strokeWidth: 2),
                                )
                              : const Text('Save'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
    );
  }

  @override
  void dispose() {
${model.fields.filter(f => !['id', 'create_date', 'write_date'].includes(f.name)).map(f =>
      `    _${f.name}Controller.dispose();`
    ).join('\n')}
    super.dispose();
  }
}`;
}
