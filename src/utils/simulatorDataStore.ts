import { OdooModuleSpec, OdooModel, OdooField } from '../types/odoo';

export interface Record {
  id: number;
  [key: string]: any;
}

export class SimulatorDataStore {
  private data: Map<string, Record[]> = new Map();
  private nextIds: Map<string, number> = new Map();
  private spec: OdooModuleSpec;

  constructor(spec: OdooModuleSpec) {
    this.spec = spec;
    this.initializeModels();
    this.generateTestData();
  }

  private initializeModels() {
    this.spec.models.forEach(model => {
      this.data.set(model.name, []);
      this.nextIds.set(model.name, 1);
    });
  }

  private getNextId(modelName: string): number {
    const currentId = this.nextIds.get(modelName) || 1;
    this.nextIds.set(modelName, currentId + 1);
    return currentId;
  }

  private getModel(modelName: string): OdooModel | undefined {
    return this.spec.models.find(m => m.name === modelName);
  }

  private generateDefaultValue(field: OdooField): any {
    switch (field.type) {
      case 'char':
        return '';
      case 'text':
        return '';
      case 'integer':
        return 0;
      case 'float':
        return 0.0;
      case 'boolean':
        return false;
      case 'date':
        return new Date().toISOString().split('T')[0];
      case 'datetime':
        return new Date().toISOString();
      case 'many2one':
        return null;
      case 'one2many':
        return [];
      case 'many2many':
        return [];
      case 'selection':
        return field.selectionOptions?.[0]?.key || '';
      case 'binary':
        return null;
      case 'html':
        return '';
      default:
        return null;
    }
  }

  private generateTestData() {
    const firstNames = ['Jean', 'Marie', 'Pierre', 'Sophie', 'Luc', 'Claire', 'Marc', 'Anne', 'Paul', 'Julie'];
    const lastNames = ['Dupont', 'Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand', 'Leroy'];
    const companies = ['Tech Corp', 'Innovation SA', 'Digital Solutions', 'Global Industries', 'Future Ventures'];
    const cities = ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Nice', 'Nantes', 'Strasbourg', 'Bordeaux'];

    this.spec.models.forEach(model => {
      for (let i = 0; i < 5; i++) {
        const record: Record = { id: this.getNextId(model.name) };

        model.fields.forEach(field => {
          if (field.name === 'id') return;

          switch (field.type) {
            case 'char':
              if (field.name.includes('name')) {
                record[field.name] = `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`;
              } else if (field.name.includes('email')) {
                record[field.name] = `user${i}@example.com`;
              } else if (field.name.includes('phone')) {
                record[field.name] = `+33 ${Math.floor(Math.random() * 900000000 + 100000000)}`;
              } else if (field.name.includes('city')) {
                record[field.name] = cities[i % cities.length];
              } else if (field.name.includes('company')) {
                record[field.name] = companies[i % companies.length];
              } else {
                record[field.name] = `${field.label} ${i + 1}`;
              }
              break;
            case 'text':
              record[field.name] = `Description pour ${field.label} numéro ${i + 1}`;
              break;
            case 'integer':
              record[field.name] = Math.floor(Math.random() * 100) + 1;
              break;
            case 'float':
              record[field.name] = parseFloat((Math.random() * 1000).toFixed(2));
              break;
            case 'boolean':
              record[field.name] = Math.random() > 0.5;
              break;
            case 'date':
              const date = new Date();
              date.setDate(date.getDate() - Math.floor(Math.random() * 365));
              record[field.name] = date.toISOString().split('T')[0];
              break;
            case 'datetime':
              const datetime = new Date();
              datetime.setHours(datetime.getHours() - Math.floor(Math.random() * 720));
              record[field.name] = datetime.toISOString();
              break;
            case 'selection':
              if (field.selectionOptions && field.selectionOptions.length > 0) {
                record[field.name] = field.selectionOptions[i % field.selectionOptions.length].key;
              }
              break;
            default:
              record[field.name] = this.generateDefaultValue(field);
          }
        });

        this.data.get(model.name)?.push(record);
      }
    });
  }

  search(modelName: string, domain: any[] = []): Record[] {
    return this.data.get(modelName) || [];
  }

  read(modelName: string, id: number): Record | undefined {
    const records = this.data.get(modelName) || [];
    return records.find(r => r.id === id);
  }

  create(modelName: string, values: Partial<Record>): Record {
    const model = this.getModel(modelName);
    if (!model) throw new Error(`Model ${modelName} not found`);

    const record: Record = { id: this.getNextId(modelName) };

    model.fields.forEach(field => {
      if (field.name === 'id') return;
      record[field.name] = values[field.name] !== undefined
        ? values[field.name]
        : this.generateDefaultValue(field);
    });

    this.data.get(modelName)?.push(record);
    return record;
  }

  write(modelName: string, id: number, values: Partial<Record>): boolean {
    const records = this.data.get(modelName);
    if (!records) return false;

    const index = records.findIndex(r => r.id === id);
    if (index === -1) return false;

    records[index] = { ...records[index], ...values };
    return true;
  }

  unlink(modelName: string, id: number): boolean {
    const records = this.data.get(modelName);
    if (!records) return false;

    const index = records.findIndex(r => r.id === id);
    if (index === -1) return false;

    records.splice(index, 1);
    return true;
  }

  getRelatedRecords(modelName: string, fieldName: string, recordId: number): Record[] {
    const model = this.getModel(modelName);
    if (!model) return [];

    const field = model.fields.find(f => f.name === fieldName);
    if (!field || !field.relatedModel) return [];

    if (field.type === 'one2many') {
      const relatedRecords = this.data.get(field.relatedModel) || [];
      return relatedRecords.filter(r => r[modelName.split('.').pop() + '_id'] === recordId);
    }

    return [];
  }

  reset() {
    this.data.clear();
    this.nextIds.clear();
    this.initializeModels();
    this.generateTestData();
  }
}
