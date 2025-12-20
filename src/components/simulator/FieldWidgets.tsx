import React from 'react';
import { OdooField } from '../../types/odoo';
import { Record } from '../../utils/simulatorDataStore';

interface FieldWidgetProps {
  field: OdooField;
  value: any;
  onChange: (value: any) => void;
  readonly?: boolean;
  relatedRecords?: Record[];
}

export function CharField({ field, value, onChange, readonly }: FieldWidgetProps) {
  return (
    <input
      type="text"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={readonly}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
      placeholder={field.help || ''}
    />
  );
}

export function TextField({ field, value, onChange, readonly }: FieldWidgetProps) {
  return (
    <textarea
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={readonly}
      rows={4}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
      placeholder={field.help || ''}
    />
  );
}

export function IntegerField({ field, value, onChange, readonly }: FieldWidgetProps) {
  return (
    <input
      type="number"
      value={value || 0}
      onChange={(e) => onChange(parseInt(e.target.value) || 0)}
      disabled={readonly}
      step="1"
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
      placeholder={field.help || ''}
    />
  );
}

export function FloatField({ field, value, onChange, readonly }: FieldWidgetProps) {
  return (
    <input
      type="number"
      value={value || 0}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      disabled={readonly}
      step="0.01"
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
      placeholder={field.help || ''}
    />
  );
}

export function BooleanField({ field, value, onChange, readonly }: FieldWidgetProps) {
  return (
    <div className="flex items-center">
      <input
        type="checkbox"
        checked={value || false}
        onChange={(e) => onChange(e.target.checked)}
        disabled={readonly}
        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:bg-gray-100"
      />
      <label className="ml-2 text-sm text-gray-600">{field.help || ''}</label>
    </div>
  );
}

export function DateField({ field, value, onChange, readonly }: FieldWidgetProps) {
  return (
    <input
      type="date"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={readonly}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
    />
  );
}

export function DatetimeField({ field, value, onChange, readonly }: FieldWidgetProps) {
  const dateValue = value ? new Date(value).toISOString().slice(0, 16) : '';

  return (
    <input
      type="datetime-local"
      value={dateValue}
      onChange={(e) => onChange(new Date(e.target.value).toISOString())}
      disabled={readonly}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
    />
  );
}

export function SelectionField({ field, value, onChange, readonly }: FieldWidgetProps) {
  return (
    <select
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={readonly}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
    >
      <option value="">-- Sélectionner --</option>
      {field.selectionOptions?.map((option) => (
        <option key={option.key} value={option.key}>
          {option.value}
        </option>
      ))}
    </select>
  );
}

export function Many2oneField({ field, value, onChange, readonly, relatedRecords }: FieldWidgetProps) {
  return (
    <select
      value={value || ''}
      onChange={(e) => onChange(e.target.value ? parseInt(e.target.value) : null)}
      disabled={readonly}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
    >
      <option value="">-- Sélectionner --</option>
      {relatedRecords?.map((record) => (
        <option key={record.id} value={record.id}>
          {record.name || record.display_name || `Record ${record.id}`}
        </option>
      ))}
    </select>
  );
}

export function HtmlField({ field, value, onChange, readonly }: FieldWidgetProps) {
  return (
    <textarea
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={readonly}
      rows={6}
      className="w-full px-3 py-2 border border-gray-300 rounded-md font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
      placeholder="HTML content..."
    />
  );
}

export function FieldWidget({ field, value, onChange, readonly, relatedRecords }: FieldWidgetProps) {
  switch (field.type) {
    case 'char':
      return <CharField field={field} value={value} onChange={onChange} readonly={readonly} />;
    case 'text':
      return <TextField field={field} value={value} onChange={onChange} readonly={readonly} />;
    case 'integer':
      return <IntegerField field={field} value={value} onChange={onChange} readonly={readonly} />;
    case 'float':
      return <FloatField field={field} value={value} onChange={onChange} readonly={readonly} />;
    case 'boolean':
      return <BooleanField field={field} value={value} onChange={onChange} readonly={readonly} />;
    case 'date':
      return <DateField field={field} value={value} onChange={onChange} readonly={readonly} />;
    case 'datetime':
      return <DatetimeField field={field} value={value} onChange={onChange} readonly={readonly} />;
    case 'selection':
      return <SelectionField field={field} value={value} onChange={onChange} readonly={readonly} />;
    case 'many2one':
      return <Many2oneField field={field} value={value} onChange={onChange} readonly={readonly} relatedRecords={relatedRecords} />;
    case 'html':
      return <HtmlField field={field} value={value} onChange={onChange} readonly={readonly} />;
    case 'one2many':
    case 'many2many':
      return (
        <div className="text-sm text-gray-500 italic">
          Relations {field.type} non supportées dans cette version
        </div>
      );
    default:
      return (
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          disabled={readonly}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
        />
      );
  }
}
