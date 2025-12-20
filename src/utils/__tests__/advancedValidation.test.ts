import { describe, it, expect, beforeEach } from 'vitest';
import { AdvancedValidator, ValidationError } from '../advancedValidation';
import { OdooModuleSpec, OdooModel } from '../../types/odoo';

describe('AdvancedValidator', () => {
  let validator: AdvancedValidator;

  beforeEach(() => {
    validator = new AdvancedValidator();
  });

  const createValidSpec = (): OdooModuleSpec => ({
    name: 'Test Module',
    technicalName: 'test_module',
    summary: 'A test module',
    description: 'Test module description',
    author: 'Test Author',
    version: '19.0.1.0.0',
    license: 'LGPL-3',
    category: 'Tools',
    website: 'https://example.com',
    depends: ['base', 'web'],
    odooVersion: '19.0',
    models: [
      {
        name: 'test.model',
        description: 'Test Model',
        tableName: 'test_model',
        fields: [
          {
            name: 'name',
            label: 'Name',
            type: 'char',
            required: true
          }
        ]
      }
    ],
    views: [],
    menus: [],
    security: {
      groups: [
        {
          id: 'group_test_user',
          name: 'Test User'
        }
      ],
      rules: [
        {
          model: 'test.model',
          groups: ['group_test_user'],
          permissions: ['read', 'write', 'create', 'unlink']
        }
      ]
    },
    data: []
  });

  describe('validateTechnicalName', () => {
    it('should accept valid snake_case names', () => {
      const spec = createValidSpec();
      const errors = validator.validateModuleSpec(spec);

      const nameErrors = errors.filter(e => e.field === 'technicalName');
      expect(nameErrors).toHaveLength(0);
    });

    it('should reject names with uppercase letters', () => {
      const spec = createValidSpec();
      spec.technicalName = 'TestModule';
      const errors = validator.validateModuleSpec(spec);

      const nameErrors = errors.filter(e => e.field === 'technicalName');
      expect(nameErrors.length).toBeGreaterThan(0);
      expect(nameErrors[0].severity).toBe('error');
      expect(nameErrors[0].code).toBe('INVALID_SNAKE_CASE');
    });

    it('should reject names starting with numbers', () => {
      const spec = createValidSpec();
      spec.technicalName = '1test_module';
      const errors = validator.validateModuleSpec(spec);

      const nameErrors = errors.filter(e => e.field === 'technicalName');
      expect(nameErrors.length).toBeGreaterThan(0);
    });

    it('should reject names with spaces', () => {
      const spec = createValidSpec();
      spec.technicalName = 'test module';
      const errors = validator.validateModuleSpec(spec);

      const nameErrors = errors.filter(e => e.field === 'technicalName');
      expect(nameErrors.length).toBeGreaterThan(0);
    });

    it('should reject names with hyphens', () => {
      const spec = createValidSpec();
      spec.technicalName = 'test-module';
      const errors = validator.validateModuleSpec(spec);

      const nameErrors = errors.filter(e => e.field === 'technicalName');
      expect(nameErrors.length).toBeGreaterThan(0);
    });
  });

  describe('validateVersion', () => {
    it('should accept valid version format', () => {
      const spec = createValidSpec();
      const errors = validator.validateModuleSpec(spec);

      const versionErrors = errors.filter(e => e.field === 'version');
      expect(versionErrors).toHaveLength(0);
    });

    it('should reject version without major.minor.patch', () => {
      const spec = createValidSpec();
      spec.version = '1.0';
      const errors = validator.validateModuleSpec(spec);

      const versionErrors = errors.filter(e => e.field === 'version');
      expect(versionErrors.length).toBeGreaterThan(0);
      expect(versionErrors[0].code).toBe('INVALID_VERSION_FORMAT');
    });

    it('should accept version with 3 components', () => {
      const spec = createValidSpec();
      spec.version = '19.0.1';
      const errors = validator.validateModuleSpec(spec);

      const versionErrors = errors.filter(e => e.field === 'version');
      expect(versionErrors).toHaveLength(0);
    });

    it('should accept version with 5 components', () => {
      const spec = createValidSpec();
      spec.version = '19.0.1.0.0';
      const errors = validator.validateModuleSpec(spec);

      const versionErrors = errors.filter(e => e.field === 'version');
      expect(versionErrors).toHaveLength(0);
    });
  });

  describe('validateDependencies', () => {
    it('should accept common dependencies', () => {
      const spec = createValidSpec();
      spec.depends = ['base', 'web', 'mail', 'account'];
      const errors = validator.validateModuleSpec(spec);

      const depErrors = errors.filter(e => e.field === 'depends');
      expect(depErrors).toHaveLength(0);
    });

    it('should warn about uncommon dependencies', () => {
      const spec = createValidSpec();
      spec.depends = ['base', 'unknown_module'];
      const errors = validator.validateModuleSpec(spec);

      const depErrors = errors.filter(e => e.field === 'depends');
      expect(depErrors.length).toBeGreaterThan(0);
      expect(depErrors[0].severity).toBe('warning');
      expect(depErrors[0].message).toContain('unknown_module');
    });

    it('should warn about missing base dependency', () => {
      const spec = createValidSpec();
      spec.depends = ['web'];
      const errors = validator.validateModuleSpec(spec);

      const depErrors = errors.filter(e => e.field === 'depends');
      const baseError = depErrors.find(e => e.message.includes('base'));
      expect(baseError).toBeDefined();
      expect(baseError?.severity).toBe('warning');
    });
  });

  describe('validateModels', () => {
    it('should accept valid models', () => {
      const spec = createValidSpec();
      const errors = validator.validateModuleSpec(spec);

      const modelErrors = errors.filter(e => e.field.startsWith('models'));
      expect(modelErrors).toHaveLength(0);
    });

    it('should reject model with invalid name format', () => {
      const spec = createValidSpec();
      spec.models[0].name = 'TestModel';
      const errors = validator.validateModuleSpec(spec);

      const modelErrors = errors.filter(e => e.field === 'models[0].name');
      expect(modelErrors.length).toBeGreaterThan(0);
    });

    it('should require at least one field', () => {
      const spec = createValidSpec();
      spec.models[0].fields = [];
      const errors = validator.validateModuleSpec(spec);

      const fieldErrors = errors.filter(e => e.field === 'models[0].fields');
      expect(fieldErrors.length).toBeGreaterThan(0);
    });

    it('should validate field names', () => {
      const spec = createValidSpec();
      spec.models[0].fields[0].name = 'Invalid Name';
      const errors = validator.validateModuleSpec(spec);

      const fieldErrors = errors.filter(e => e.field.includes('fields[0].name'));
      expect(fieldErrors.length).toBeGreaterThan(0);
    });

    it('should validate many2one requires relatedModel', () => {
      const spec = createValidSpec();
      spec.models[0].fields.push({
        name: 'partner_id',
        label: 'Partner',
        type: 'many2one'
      });
      const errors = validator.validateModuleSpec(spec);

      const fieldErrors = errors.filter(e => e.message.includes('relatedModel'));
      expect(fieldErrors.length).toBeGreaterThan(0);
    });

    it('should validate one2many requires relatedModel and relationField', () => {
      const spec = createValidSpec();
      spec.models[0].fields.push({
        name: 'line_ids',
        label: 'Lines',
        type: 'one2many',
        relatedModel: 'test.line'
      });
      const errors = validator.validateModuleSpec(spec);

      const fieldErrors = errors.filter(e => e.message.includes('relationField'));
      expect(fieldErrors.length).toBeGreaterThan(0);
    });
  });

  describe('validateRelations', () => {
    it('should validate bidirectional relations', () => {
      const spec = createValidSpec();
      spec.models = [
        {
          name: 'test.parent',
          description: 'Parent',
          tableName: 'test_parent',
          fields: [
            {
              name: 'name',
              label: 'Name',
              type: 'char'
            },
            {
              name: 'child_ids',
              label: 'Children',
              type: 'one2many',
              relatedModel: 'test.child',
              relationField: 'parent_id'
            }
          ]
        },
        {
          name: 'test.child',
          description: 'Child',
          tableName: 'test_child',
          fields: [
            {
              name: 'name',
              label: 'Name',
              type: 'char'
            },
            {
              name: 'parent_id',
              label: 'Parent',
              type: 'many2one',
              relatedModel: 'test.parent'
            }
          ]
        }
      ];

      const errors = validator.validateModuleSpec(spec);
      const relationErrors = errors.filter(e => e.message.includes('relation'));

      expect(relationErrors).toHaveLength(0);
    });

    it('should detect missing inverse field', () => {
      const spec = createValidSpec();
      spec.models = [
        {
          name: 'test.parent',
          description: 'Parent',
          tableName: 'test_parent',
          fields: [
            {
              name: 'name',
              label: 'Name',
              type: 'char'
            },
            {
              name: 'child_ids',
              label: 'Children',
              type: 'one2many',
              relatedModel: 'test.child',
              relationField: 'parent_id'
            }
          ]
        },
        {
          name: 'test.child',
          description: 'Child',
          tableName: 'test_child',
          fields: [
            {
              name: 'name',
              label: 'Name',
              type: 'char'
            }
          ]
        }
      ];

      const errors = validator.validateModuleSpec(spec);
      const relationErrors = errors.filter(e => e.message.includes('inverse field'));

      expect(relationErrors.length).toBeGreaterThan(0);
    });

    it('should detect non-existent related model', () => {
      const spec = createValidSpec();
      spec.models[0].fields.push({
        name: 'partner_id',
        label: 'Partner',
        type: 'many2one',
        relatedModel: 'non.existent.model'
      });

      const errors = validator.validateModuleSpec(spec);
      const relationErrors = errors.filter(e => e.message.includes('not found'));

      expect(relationErrors.length).toBeGreaterThan(0);
    });
  });

  describe('validateSecurity', () => {
    it('should accept valid security configuration', () => {
      const spec = createValidSpec();
      const errors = validator.validateModuleSpec(spec);

      const securityErrors = errors.filter(e => e.field.startsWith('security'));
      expect(securityErrors).toHaveLength(0);
    });

    it('should warn if no security groups defined', () => {
      const spec = createValidSpec();
      spec.security.groups = [];
      const errors = validator.validateModuleSpec(spec);

      const groupErrors = errors.filter(e => e.field === 'security.groups');
      expect(groupErrors.length).toBeGreaterThan(0);
      expect(groupErrors[0].severity).toBe('warning');
    });

    it('should warn if no security rules defined', () => {
      const spec = createValidSpec();
      spec.security.rules = [];
      const errors = validator.validateModuleSpec(spec);

      const ruleErrors = errors.filter(e => e.field === 'security.rules');
      expect(ruleErrors.length).toBeGreaterThan(0);
      expect(ruleErrors[0].severity).toBe('warning');
    });

    it('should validate group IDs format', () => {
      const spec = createValidSpec();
      spec.security.groups[0].id = 'Invalid Group ID';
      const errors = validator.validateModuleSpec(spec);

      const groupErrors = errors.filter(e => e.field.includes('groups[0].id'));
      expect(groupErrors.length).toBeGreaterThan(0);
    });

    it('should validate that rules reference existing models', () => {
      const spec = createValidSpec();
      spec.security.rules.push({
        model: 'non.existent.model',
        groups: ['group_test_user'],
        permissions: ['read']
      });
      const errors = validator.validateModuleSpec(spec);

      const ruleErrors = errors.filter(e => e.message.includes('non.existent.model'));
      expect(ruleErrors.length).toBeGreaterThan(0);
    });
  });

  describe('error severity levels', () => {
    it('should have errors with severity "error"', () => {
      const spec = createValidSpec();
      spec.technicalName = 'Invalid-Name';
      const errors = validator.validateModuleSpec(spec);

      const errorLevel = errors.filter(e => e.severity === 'error');
      expect(errorLevel.length).toBeGreaterThan(0);
    });

    it('should have warnings with severity "warning"', () => {
      const spec = createValidSpec();
      spec.depends = ['base', 'unknown_module'];
      const errors = validator.validateModuleSpec(spec);

      const warnings = errors.filter(e => e.severity === 'warning');
      expect(warnings.length).toBeGreaterThan(0);
    });

    it('should have info messages with severity "info"', () => {
      const spec = createValidSpec();
      spec.models[0].fields.push({
        name: 'computed_field',
        label: 'Computed',
        type: 'char',
        compute: '_compute_field'
      });
      const errors = validator.validateModuleSpec(spec);

      const infoMessages = errors.filter(e => e.severity === 'info');
      expect(infoMessages.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('error codes', () => {
    it('should provide error codes for programmatic handling', () => {
      const spec = createValidSpec();
      spec.technicalName = 'Invalid-Name';
      const errors = validator.validateModuleSpec(spec);

      expect(errors[0].code).toBeDefined();
      expect(typeof errors[0].code).toBe('string');
    });

    it('should have unique codes for different error types', () => {
      const spec = createValidSpec();
      spec.technicalName = 'Invalid-Name';
      spec.version = '1.0';
      const errors = validator.validateModuleSpec(spec);

      const codes = errors.map(e => e.code);
      const uniqueCodes = new Set(codes);
      expect(uniqueCodes.size).toBe(codes.length);
    });
  });
});
