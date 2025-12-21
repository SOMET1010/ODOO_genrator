import { describe, it, expect } from 'vitest';
import {
  generateEnrichedModel,
  generateEnrichedFormView,
  generateEnrichedTreeView,
  generateEnrichedKanbanView,
  generateEnrichedCalendarView,
  generateEnrichedPivotView,
  generateEnrichedGraphView,
  generateEnrichedSearchView
} from '../generators/enriched';
import { OdooModel, OdooField } from '../../types/odoo';

describe('Enriched Generators', () => {
  const createTestModel = (overrides: Partial<OdooModel> = {}): OdooModel => ({
    name: 'test.model',
    description: 'Test Model',
    tableName: 'test_model',
    fields: [
      {
        name: 'name',
        label: 'Name',
        type: 'char',
        required: true
      },
      {
        name: 'description',
        label: 'Description',
        type: 'text'
      },
      {
        name: 'active',
        label: 'Active',
        type: 'boolean',
        default: true
      }
    ],
    ...overrides
  });

  describe('generateEnrichedModel', () => {
    it('should generate a basic model with proper imports', () => {
      const model = createTestModel();
      const result = generateEnrichedModel(model);

      expect(result).toContain('from odoo import models, fields');
      expect(result).toContain('class TestModel(models.Model):');
      expect(result).toContain("_name = 'test.model'");
      expect(result).toContain("_description = 'Test Model'");
    });

    it('should generate model with docstring', () => {
      const model = createTestModel();
      const result = generateEnrichedModel(model);

      expect(result).toContain('"""Test Model');
      expect(result).toContain('This model represents test model');
      expect(result).toContain('Fields:');
      expect(result).toContain('- name: Name (char)');
    });

    it('should generate fields with proper parameters', () => {
      const model = createTestModel();
      const result = generateEnrichedModel(model);

      expect(result).toContain("name = fields.Char(string='Name', required=True)");
      expect(result).toContain("description = fields.Text(string='Description')");
      expect(result).toContain("active = fields.Boolean(string='Active', default=True)");
    });

    it('should handle monetary fields', () => {
      const model = createTestModel({
        fields: [
          {
            name: 'amount',
            label: 'Amount',
            type: 'monetary',
            required: true
          }
        ]
      });
      const result = generateEnrichedModel(model);

      expect(result).toContain("fields.Monetary(string='Amount'");
      expect(result).toContain("currency_field='currency_id'");
      expect(result).toContain('required=True');
    });

    it('should handle many2one fields with proper comodel', () => {
      const model = createTestModel({
        fields: [
          {
            name: 'partner_id',
            label: 'Partner',
            type: 'many2one',
            relatedModel: 'res.partner',
            required: true
          }
        ]
      });
      const result = generateEnrichedModel(model);

      expect(result).toContain("fields.Many2one(comodel_name='res.partner'");
      expect(result).toContain('ondelete="set null"');
    });

    it('should handle one2many fields', () => {
      const model = createTestModel({
        fields: [
          {
            name: 'line_ids',
            label: 'Lines',
            type: 'one2many',
            relatedModel: 'test.line',
            relationField: 'test_id'
          }
        ]
      });
      const result = generateEnrichedModel(model);

      expect(result).toContain("fields.One2many(comodel_name='test.line'");
      expect(result).toContain("inverse_name='test_id'");
    });

    it('should handle selection fields', () => {
      const model = createTestModel({
        fields: [
          {
            name: 'state',
            label: 'State',
            type: 'selection',
            selectionOptions: [
              { key: 'draft', value: 'Draft' },
              { key: 'done', value: 'Done' }
            ]
          }
        ]
      });
      const result = generateEnrichedModel(model);

      expect(result).toContain("fields.Selection(selection=[('draft', 'Draft'), ('done', 'Done')]");
    });

    it('should generate compute methods for computed fields', () => {
      const model = createTestModel({
        fields: [
          {
            name: 'total',
            label: 'Total',
            type: 'float',
            compute: '_compute_total',
            store: true
          }
        ]
      });
      const result = generateEnrichedModel(model);

      expect(result).toContain('from odoo import models, fields, api');
      expect(result).toContain("compute='_compute_total'");
      expect(result).toContain('store=True');
      expect(result).toContain('@api.depends()');
      expect(result).toContain('def _compute_total(self):');
    });

    it('should generate SQL constraints', () => {
      const model = createTestModel({
        _sql_constraints: [
          {
            name: 'name_unique',
            sql: 'UNIQUE(name)',
            message: 'Name must be unique'
          }
        ]
      });
      const result = generateEnrichedModel(model);

      expect(result).toContain('_sql_constraints = [');
      expect(result).toContain("('name_unique', 'UNIQUE(name)', 'Name must be unique')");
    });

    it('should handle _rec_name and _order', () => {
      const model = createTestModel({
        _rec_name: 'code',
        _order: 'sequence, name'
      });
      const result = generateEnrichedModel(model);

      expect(result).toContain("_rec_name = 'code'");
      expect(result).toContain("_order = 'sequence, name'");
    });
  });

  describe('generateEnrichedFormView', () => {
    it('should generate basic form view', () => {
      const model = createTestModel();
      const result = generateEnrichedFormView(model);

      expect(result).toContain('<?xml version="1.0" encoding="utf-8"?>');
      expect(result).toContain('<odoo>');
      expect(result).toContain('<form string="Test Model">');
      expect(result).toContain('</form>');
    });

    it('should organize fields into groups', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' },
          { name: 'code', label: 'Code', type: 'char' },
          { name: 'partner_id', label: 'Partner', type: 'many2one', relatedModel: 'res.partner' }
        ]
      });
      const result = generateEnrichedFormView(model);

      expect(result).toContain('<group>');
      expect(result).toContain('<field name="name"/>');
      expect(result).toContain('<field name="code"/>');
    });

    it('should create notebook for one2many fields', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' },
          {
            name: 'line_ids',
            label: 'Lines',
            type: 'one2many',
            relatedModel: 'test.line',
            relationField: 'test_id'
          }
        ]
      });
      const result = generateEnrichedFormView(model);

      expect(result).toContain('<notebook>');
      expect(result).toContain('<page string="Lines">');
      expect(result).toContain('<field name="line_ids">');
      expect(result).toContain('<tree>');
    });

    it('should include chatter', () => {
      const model = createTestModel();
      const result = generateEnrichedFormView(model);

      expect(result).toContain('<div class="oe_chatter">');
      expect(result).toContain('<field name="message_follower_ids"');
      expect(result).toContain('<field name="message_ids"/>');
    });
  });

  describe('generateEnrichedTreeView', () => {
    it('should generate tree view with intelligent field selection', () => {
      const model = createTestModel();
      const result = generateEnrichedTreeView(model);

      expect(result).toContain('<tree string="Test Model">');
      expect(result).toContain('<field name="name"/>');
    });

    it('should prioritize name field', () => {
      const model = createTestModel({
        fields: [
          { name: 'code', label: 'Code', type: 'char' },
          { name: 'name', label: 'Name', type: 'char' },
          { name: 'date', label: 'Date', type: 'date' }
        ]
      });
      const result = generateEnrichedTreeView(model);

      const nameIndex = result.indexOf('<field name="name"/>');
      const codeIndex = result.indexOf('<field name="code"/>');
      expect(nameIndex).toBeLessThan(codeIndex);
    });

    it('should add monetary widget', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' },
          { name: 'amount', label: 'Amount', type: 'monetary' }
        ]
      });
      const result = generateEnrichedTreeView(model);

      expect(result).toContain('<field name="amount" widget="monetary"/>');
    });
  });

  describe('generateEnrichedKanbanView', () => {
    it('should generate kanban view', () => {
      const model = createTestModel();
      const result = generateEnrichedKanbanView(model);

      expect(result).toContain('<kanban');
      expect(result).toContain('<templates>');
      expect(result).toContain('t-name="kanban-box"');
    });

    it('should use state field for grouping', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' },
          {
            name: 'state',
            label: 'State',
            type: 'selection',
            selectionOptions: [
              { key: 'draft', value: 'Draft' },
              { key: 'done', value: 'Done' }
            ]
          }
        ]
      });
      const result = generateEnrichedKanbanView(model);

      expect(result).toContain('default_group_by="state"');
    });
  });

  describe('generateEnrichedCalendarView', () => {
    it('should generate calendar view with date field', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' },
          { name: 'date', label: 'Date', type: 'date' }
        ]
      });
      const result = generateEnrichedCalendarView(model);

      expect(result).toContain('<calendar');
      expect(result).toContain('date_start="date"');
    });

    it('should return empty string if no date field', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' }
        ]
      });
      const result = generateEnrichedCalendarView(model);

      expect(result).toBe('');
    });

    it('should detect date_stop field', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' },
          { name: 'date_start', label: 'Start Date', type: 'datetime' },
          { name: 'date_end', label: 'End Date', type: 'datetime' }
        ]
      });
      const result = generateEnrichedCalendarView(model);

      expect(result).toContain('date_start="date_start"');
      expect(result).toContain('date_stop="date_end"');
    });
  });

  describe('generateEnrichedPivotView', () => {
    it('should generate pivot view with numeric fields', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' },
          { name: 'quantity', label: 'Quantity', type: 'integer' },
          { name: 'amount', label: 'Amount', type: 'float' }
        ]
      });
      const result = generateEnrichedPivotView(model);

      expect(result).toContain('<pivot');
      expect(result).toContain('type="measure"');
      expect(result).toContain('<field name="quantity"');
      expect(result).toContain('<field name="amount"');
    });

    it('should return empty string if no numeric fields', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' }
        ]
      });
      const result = generateEnrichedPivotView(model);

      expect(result).toBe('');
    });
  });

  describe('generateEnrichedGraphView', () => {
    it('should generate graph view with numeric and groupby fields', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' },
          { name: 'partner_id', label: 'Partner', type: 'many2one', relatedModel: 'res.partner' },
          { name: 'amount', label: 'Amount', type: 'float' }
        ]
      });
      const result = generateEnrichedGraphView(model);

      expect(result).toContain('<graph');
      expect(result).toContain('type="bar"');
      expect(result).toContain('<field name="partner_id"/>');
      expect(result).toContain('<field name="amount" type="measure"/>');
    });

    it('should return empty string if no numeric fields', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' }
        ]
      });
      const result = generateEnrichedGraphView(model);

      expect(result).toBe('');
    });
  });

  describe('generateEnrichedSearchView', () => {
    it('should generate search view with searchable fields', () => {
      const model = createTestModel();
      const result = generateEnrichedSearchView(model);

      expect(result).toContain('<search');
      expect(result).toContain('<field name="name"/>');
    });

    it('should include filters for boolean and selection fields', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' },
          { name: 'active', label: 'Active', type: 'boolean' },
          {
            name: 'state',
            label: 'State',
            type: 'selection',
            selectionOptions: [
              { key: 'draft', value: 'Draft' },
              { key: 'done', value: 'Done' }
            ]
          }
        ]
      });
      const result = generateEnrichedSearchView(model);

      expect(result).toContain('<filter string="Active"');
      expect(result).toContain('<filter string="Draft"');
    });

    it('should include group by section', () => {
      const model = createTestModel({
        fields: [
          { name: 'name', label: 'Name', type: 'char' },
          { name: 'partner_id', label: 'Partner', type: 'many2one', relatedModel: 'res.partner' }
        ]
      });
      const result = generateEnrichedSearchView(model);

      expect(result).toContain('<group expand="0" string="Group By">');
      expect(result).toContain("context=\"{'group_by': 'partner_id'}\"");
    });
  });
});
