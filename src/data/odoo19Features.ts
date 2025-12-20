export interface OdooFeature {
  name: string;
  category: 'python' | 'xml' | 'views' | 'orm' | 'security' | 'performance' | 'assets';
  description: string;
  example?: string;
  deprecated?: string[];
  replacement?: string;
  isNew?: boolean;
}

export const odoo19Features: OdooFeature[] = [
  {
    name: 'Invisible Attribute (states replacement)',
    category: 'views',
    description: 'Replace states attribute with invisible for conditional visibility',
    example: `<field name="description" invisible="state not in ['draft', 'confirmed']"/>`,
    deprecated: ['states'],
    replacement: 'invisible',
    isNew: true,
  },
  {
    name: 'Modern Widget System',
    category: 'views',
    description: 'Refactored widget system with better performance',
    example: `<field name="amount" widget="monetary" options="{'currency_field': 'currency_id'}"/>`,
    isNew: true,
  },
  {
    name: 'Enhanced Many2one Widget',
    category: 'views',
    description: 'Improved many2one with autocomplete and search',
    example: `<field name="partner_id" widget="many2one" options="{'no_create': True, 'no_open': False}"/>`,
  },
  {
    name: 'Activity Widget Improvements',
    category: 'views',
    description: 'Better activity tracking and display',
    example: `<field name="activity_ids" widget="mail_activity"/>`,
  },
  {
    name: 'Command Pattern for Relations',
    category: 'python',
    description: 'New Command class for cleaner relation operations',
    example: `from odoo import Command

record.line_ids = [
    Command.create({'name': 'Line 1'}),
    Command.update(line_id, {'quantity': 5}),
    Command.delete(old_line_id),
]`,
    isNew: true,
  },
  {
    name: 'Improved ORM Methods',
    category: 'orm',
    description: 'New ORM methods for better performance',
    example: `records.filtered_domain([('state', '=', 'done')])  # More efficient than filtered()`,
    isNew: true,
  },
  {
    name: 'Better Computed Field Dependencies',
    category: 'python',
    description: 'More precise dependency tracking',
    example: `@api.depends('order_line.price_total')
def _compute_amount_total(self):
    for order in self:
        order.amount_total = sum(order.order_line.mapped('price_total'))`,
  },
  {
    name: 'Web Assets Management',
    category: 'assets',
    description: 'New assets management system in manifest',
    example: `'assets': {
    'web.assets_backend': [
        'my_module/static/src/js/**/*',
    ],
    'web.assets_frontend': [
        'my_module/static/src/scss/frontend.scss',
    ],
}`,
    isNew: true,
  },
  {
    name: 'Owl Components Support',
    category: 'views',
    description: 'Full support for Owl JavaScript framework',
    example: `/** @odoo-module **/
import { Component } from "@odoo/owl";

export class MyComponent extends Component {
    static template = "my_module.MyTemplate";
}`,
    isNew: true,
  },
  {
    name: 'Better Calendar Views',
    category: 'views',
    description: 'Enhanced calendar with better navigation',
    example: `<calendar date_start="start_date" date_stop="end_date" color="user_id" mode="month" quick_create="0">
    <field name="name"/>
    <field name="user_id" filters="1" avatar_field="avatar_128"/>
</calendar>`,
  },
  {
    name: 'Improved Search Panel',
    category: 'views',
    description: 'Better search panel with hierarchical filters',
    example: `<searchpanel>
    <field name="category_id" icon="fa-tag" enable_counters="1"/>
    <field name="stage_id" select="multi" icon="fa-bars"/>
</searchpanel>`,
  },
  {
    name: 'Better Form Validation',
    category: 'python',
    description: 'Enhanced model constraints and validation',
    example: `from odoo.exceptions import ValidationError

@api.constrains('start_date', 'end_date')
def _check_dates(self):
    for record in self:
        if record.end_date and record.start_date > record.end_date:
            raise ValidationError("End date must be after start date")`,
  },
  {
    name: 'Optimized Read Group',
    category: 'orm',
    description: 'Better performance for grouped queries',
    example: `results = self.env['sale.order'].read_group(
    [('state', '=', 'sale')],
    ['amount_total:sum'],
    ['partner_id'],
    lazy=False
)`,
  },
  {
    name: 'Better Field Tracking',
    category: 'python',
    description: 'Improved field tracking for audit trails',
    example: `name = fields.Char('Name', tracking=True)
state = fields.Selection([...], tracking=True)`,
  },
  {
    name: 'Enhanced Security Groups',
    category: 'security',
    description: 'Better group inheritance and management',
    example: `<record id="group_manager" model="res.groups">
    <field name="name">Manager</field>
    <field name="implied_ids" eval="[(4, ref('base.group_user'))]"/>
</record>`,
  },
];

export const odoo19DeprecatedFeatures = [
  {
    feature: 'states Attribute',
    deprecated: ['states="draft,confirmed"'],
    replacement: 'invisible="state not in [\'draft\', \'confirmed\']"',
    severity: 'critical',
    autoFixable: true,
  },
  {
    feature: 'Direct Relation Manipulation',
    deprecated: ['record.line_ids = [(0, 0, vals)]'],
    replacement: 'Use Command.create(), Command.update(), etc.',
    severity: 'high',
    autoFixable: true,
  },
  {
    feature: 'Old Filter Syntax',
    deprecated: ['filtered(lambda r: r.state == \'done\')'],
    replacement: 'filtered_domain([(\'state\', \'=\', \'done\')])',
    severity: 'medium',
    autoFixable: true,
  },
  {
    feature: 'statusbar_colors',
    deprecated: ['statusbar_colors'],
    replacement: 'Remove attribute, use decoration-* on status fields',
    severity: 'high',
    autoFixable: true,
  },
  {
    feature: 'button_box Old Style',
    deprecated: ['<div class="oe_button_box">'],
    replacement: '<div class="oe_button_box" name="button_box">',
    severity: 'low',
    autoFixable: true,
  },
];

export const odoo19BestPractices = [
  'Always use invisible instead of states attribute',
  'Use Command pattern for all relation operations',
  'Leverage filtered_domain() for better performance',
  'Define assets in manifest using web.assets_backend',
  'Use Owl components for complex UI interactions',
  'Implement proper field tracking for audit trails',
  'Use searchpanel for better filtering UX',
  'Always validate date ranges with @api.constrains',
  'Use avatar_field in kanban/calendar for user display',
  'Enable counters in searchpanel for better UX',
];

export const odoo19PerformanceOptimizations = [
  {
    name: 'Use filtered_domain',
    before: `records.filtered(lambda r: r.state == 'done')`,
    after: `records.filtered_domain([('state', '=', 'done')])`,
    improvement: '3-5x faster for large datasets',
  },
  {
    name: 'Batch Operations',
    before: `for record in records:
    record.state = 'done'`,
    after: `records.write({'state': 'done'})`,
    improvement: '10x faster',
  },
  {
    name: 'Prefetch Related Fields',
    before: `for order in orders:
    print(order.partner_id.name)`,
    after: `orders.mapped('partner_id')  # Prefetch
for order in orders:
    print(order.partner_id.name)`,
    improvement: 'Reduces database queries',
  },
  {
    name: 'Use read_group Instead of Loop',
    before: `totals = {}
for record in records:
    if record.category_id not in totals:
        totals[record.category_id] = 0
    totals[record.category_id] += record.amount`,
    after: `totals = self.read_group(
    [('id', 'in', records.ids)],
    ['amount:sum'],
    ['category_id']
)`,
    improvement: 'Single database query',
  },
];

export const odoo19MigrationGuide = {
  statesAttribute: {
    title: 'Replace states with invisible',
    description: 'The states attribute is deprecated in v19. Use invisible instead.',
    examples: [
      {
        before: `<field name="note" states="draft,confirmed"/>`,
        after: `<field name="note" invisible="state not in ['draft', 'confirmed']"/>`,
      },
      {
        before: `<button name="action_confirm" states="draft"/>`,
        after: `<button name="action_confirm" invisible="state != 'draft'"/>`,
      },
    ],
  },
  relationCommands: {
    title: 'Use Command Pattern',
    description: 'Replace tuple-based relation operations with Command class.',
    examples: [
      {
        before: `record.line_ids = [(0, 0, {'name': 'New Line'})]`,
        after: `from odoo import Command
record.line_ids = [Command.create({'name': 'New Line'})]`,
      },
      {
        before: `record.tag_ids = [(6, 0, tag_ids)]`,
        after: `record.tag_ids = [Command.set(tag_ids)]`,
      },
      {
        before: `record.line_ids = [(2, line_id)]`,
        after: `record.line_ids = [Command.delete(line_id)]`,
      },
    ],
  },
  filteredDomain: {
    title: 'Use filtered_domain for Performance',
    description: 'Replace lambda filters with filtered_domain for better performance.',
    examples: [
      {
        before: `done_records = records.filtered(lambda r: r.state == 'done')`,
        after: `done_records = records.filtered_domain([('state', '=', 'done')])`,
      },
      {
        before: `active_partners = partners.filtered(lambda p: p.active and p.customer_rank > 0)`,
        after: `active_partners = partners.filtered_domain([('active', '=', True), ('customer_rank', '>', 0)])`,
      },
    ],
  },
};
