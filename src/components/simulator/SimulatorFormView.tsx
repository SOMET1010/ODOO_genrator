import React, { useState, useEffect } from 'react';
import { Save, X, AlertCircle } from 'lucide-react';
import { OdooModel, OdooView } from '../../types/odoo';
import { SimulatorDataStore, Record } from '../../utils/simulatorDataStore';
import { FieldWidget } from './FieldWidgets';

interface SimulatorFormViewProps {
  model: OdooModel;
  recordId?: number;
  dataStore: SimulatorDataStore;
  onSave: () => void;
  onCancel: () => void;
  view?: OdooView;
}

export default function SimulatorFormView({
  model,
  recordId,
  dataStore,
  onSave,
  onCancel,
  view,
}: SimulatorFormViewProps) {
  const [record, setRecord] = useState<Record>({} as Record);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [relatedRecordsCache, setRelatedRecordsCache] = useState<Record<string, Record[]>>({});

  useEffect(() => {
    if (recordId) {
      const existingRecord = dataStore.read(model.name, recordId);
      if (existingRecord) {
        setRecord(existingRecord);
      }
    } else {
      const newRecord: Record = { id: 0 };
      model.fields.forEach((field) => {
        if (field.name !== 'id') {
          newRecord[field.name] = getDefaultValue(field.type);
        }
      });
      setRecord(newRecord);
    }

    const cache: Record<string, Record[]> = {};
    model.fields.forEach((field) => {
      if (field.type === 'many2one' && field.relatedModel) {
        cache[field.name] = dataStore.search(field.relatedModel);
      }
    });
    setRelatedRecordsCache(cache);
    setErrors({});
  }, [recordId, model.name, model.fields.length, dataStore]);

  const getDefaultValue = (type: string) => {
    switch (type) {
      case 'char':
      case 'text':
        return '';
      case 'integer':
      case 'float':
        return 0;
      case 'boolean':
        return false;
      case 'date':
        return new Date().toISOString().split('T')[0];
      case 'datetime':
        return new Date().toISOString();
      case 'many2one':
        return null;
      case 'one2many':
      case 'many2many':
        return [];
      default:
        return null;
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    model.fields.forEach((field) => {
      if (field.required && field.name !== 'id') {
        const value = record[field.name];
        if (value === null || value === undefined || value === '') {
          newErrors[field.name] = `${field.label} est requis`;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }

    try {
      if (recordId) {
        dataStore.write(model.name, recordId, record);
      } else {
        dataStore.create(model.name, record);
      }
      onSave();
    } catch (error) {
      console.error('Error saving record:', error);
    }
  };

  const handleFieldChange = (fieldName: string, value: any) => {
    setRecord((prev) => ({
      ...prev,
      [fieldName]: value,
    }));

    if (errors[fieldName]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldName];
        return newErrors;
      });
    }
  };

  return (
    <div className="bg-white h-full flex flex-col">
      <div className="bg-white border-b border-gray-300 px-4 py-3 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">
          {recordId ? `${model.description}` : `Nouveau ${model.description}`}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="px-3 py-1.5 bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 font-medium flex items-center gap-1.5 transition-colors text-sm"
          >
            <X size={16} />
            Annuler
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-1.5 bg-purple-700 text-white rounded hover:bg-purple-800 font-medium flex items-center gap-1.5 transition-colors text-sm"
          >
            <Save size={16} />
            Enregistrer
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {Object.keys(errors).length > 0 && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <h3 className="font-semibold text-red-800 mb-1">Erreurs de validation</h3>
              <ul className="text-sm text-red-700 list-disc list-inside">
                {Object.values(errors).map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {model.fields
            .filter((field) => {
              if (field.name === 'id') return false;
              if (view && view.fields && view.fields.length > 0) {
                return view.fields.includes(field.name);
              }
              return true;
            })
            .map((field) => (
              <div
                key={field.name}
                className={field.type === 'text' || field.type === 'html' ? 'md:col-span-2' : ''}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                  {field.readonly && (
                    <span className="ml-2 text-xs text-gray-500 italic">(Lecture seule)</span>
                  )}
                </label>
                <FieldWidget
                  field={field}
                  value={record[field.name]}
                  onChange={(value) => handleFieldChange(field.name, value)}
                  readonly={field.readonly}
                  relatedRecords={relatedRecordsCache[field.name]}
                />
                {errors[field.name] && (
                  <p className="mt-1 text-sm text-red-600">{errors[field.name]}</p>
                )}
                {field.help && !errors[field.name] && (
                  <p className="mt-1 text-sm text-gray-500">{field.help}</p>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
