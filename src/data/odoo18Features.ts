export interface OdooFeature {
  name: string;
  category: 'python' | 'xml' | 'views' | 'orm' | 'security' | 'performance';
  description: string;
  example?: string;
  deprecated?: string[];
  replacement?: string;
}

export const odoo18Features: OdooFeature[] = [
  {
    name: 'Improved Statusbar Widget',
    category: 'views',
    description: 'Enhanced statusbar with better visual feedback and clickable states',
    example: `<field name="state" widget="statusbar" statusbar_visible="draft,confirmed,done" clickable="1"/>`,
  },
  {
    name: 'Badge Widget',
    category: 'views',
    description: 'New badge widget for displaying tags and labels',
    example: `<field name="priority" widget="badge" decoration-info="priority == 'low'" decoration-warning="priority == 'medium'" decoration-danger="priority == 'high'"/>`,
  },
  {
    name: 'Enhanced Many2many Tags',
    category: 'views',
    description: 'Improved many2many_tags widget with color support',
    example: `<field name="tag_ids" widget="many2many_tags" options="{'color_field': 'color', 'no_create_edit': True}"/>`,
  },
  {
    name: 'Improved Search Filters',
    category: 'views',
    description: 'New search filter options with better grouping',
    example: `<filter string="This Month" name="this_month" domain="[('date', '>=', (context_today() - relativedelta(months=1)).strftime('%Y-%m-01'))]"/>`,
  },
  {
    name: 'Enhanced Kanban Views',
    category: 'views',
    description: 'Better kanban cards with improved templates',
    example: `<kanban class="o_kanban_mobile" sample="1">
    <field name="name"/>
    <templates>
        <t t-name="kanban-box">
            <div class="oe_kanban_card oe_kanban_global_click">
                <div class="o_kanban_record_top">
                    <strong><field name="name"/></strong>
                </div>
            </div>
        </t>
    </templates>
</kanban>`,
  },
  {
    name: 'JSON Field Type',
    category: 'python',
    description: 'Native JSON field type for storing structured data',
    example: `metadata = fields.Json('Metadata', default={})`,
  },
  {
    name: 'Improved Compute Methods',
    category: 'python',
    description: 'Better performance for computed fields with store=True',
    example: `@api.depends('line_ids.amount')
def _compute_total(self):
    for record in self:
        record.total = sum(record.line_ids.mapped('amount'))`,
  },
  {
    name: 'Better Record Rules',
    category: 'security',
    description: 'Enhanced record rules with improved performance',
    example: `<record id="rule_own_records" model="ir.rule">
    <field name="name">User Own Records</field>
    <field name="model_id" ref="model_my_model"/>
    <field name="domain_force">[('user_id', '=', user.id)]</field>
</record>`,
  },
  {
    name: 'Batch Operations',
    category: 'orm',
    description: 'Optimized batch operations for better performance',
    example: `records.write({'state': 'done'})  # Automatically batched`,
  },
  {
    name: 'Improved Search Performance',
    category: 'performance',
    description: 'Better indexing and search optimization',
    example: `name = fields.Char('Name', index=True)  # Better search performance`,
  },
];

export const odoo18DeprecatedFeatures = [
  {
    feature: 'Old Statusbar Attributes',
    deprecated: ['statusbar_colors'],
    replacement: 'Use decoration-* attributes instead',
    severity: 'warning',
  },
  {
    feature: 'Colors Attribute in Tree Views',
    deprecated: ['colors'],
    replacement: 'Use decoration-danger, decoration-warning, etc.',
    severity: 'high',
  },
  {
    feature: 'String Domains in XML',
    deprecated: ['domain as string'],
    replacement: 'Use list format: domain="[(\'field\', \'=\', value)]"',
    severity: 'warning',
  },
];

export const odoo18BestPractices = [
  'Use JSON fields for flexible metadata storage',
  'Always index frequently searched fields',
  'Use computed fields with store=True for better performance',
  'Leverage new badge widget for status indicators',
  'Use decoration-* attributes instead of colors',
  'Implement proper record rules for multi-company scenarios',
  'Use sample="1" in kanban views for demo data',
];
