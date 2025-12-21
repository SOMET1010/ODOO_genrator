import { OdooModuleSpec } from '../../../types/odoo';

export function generateManifestV19(spec: OdooModuleSpec): string {
  const version = spec.version || '19.0.1.0.0';
  const license = spec.license || 'LGPL-3';
  const author = spec.author || 'Your Company';
  const website = spec.website || 'https://www.yourcompany.com';
  const category = spec.category || 'Uncategorized';

  const dataFiles = [
    'security/security.xml',
    'security/ir.model.access.csv',
    ...spec.models.map(m => `views/${m.tableName}_views.xml`),
    'views/menu.xml',
  ];

  return `{
    'name': '${spec.name}',
    'version': '${version}',
    'category': '${category}',
    'summary': '${spec.summary || spec.name}',
    'description': """
${spec.description || spec.summary || spec.name}
    """,
    'author': '${author}',
    'website': '${website}',
    'license': '${license}',
    'depends': [${spec.depends.map(d => `'${d}'`).join(', ')}],
    'data': [
${dataFiles.map(f => `        '${f}',`).join('\n')}
    ],
    'assets': {
        'web.assets_backend': [
            '${spec.technicalName}/static/src/**/*',
        ],
    },
    'demo': [],
    'installable': True,
    'application': True,
    'auto_install': False,
}
`;
}
