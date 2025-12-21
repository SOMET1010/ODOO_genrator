import React from 'react';
import { CDCData } from '../../types/cdc';

interface CDCFormFieldProps {
  field: any;
  value: string;
  onChange: (fieldName: keyof CDCData, value: string) => void;
}

export default function CDCFormField({ field, value, onChange }: CDCFormFieldProps) {
  if (field.type === 'select') {
    return (
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {field.label}
          {field.helpText && (
            <span className="text-gray-500 text-xs ml-2">({field.helpText})</span>
          )}
        </label>
        <select
          value={value}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
        >
          {field.options?.map((option: any) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === 'textarea' || field.type === 'multiline') {
    return (
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {field.label}
          {field.helpText && (
            <span className="text-gray-500 text-xs ml-2">({field.helpText})</span>
          )}
        </label>
        <textarea
          value={value}
          onChange={(e) => onChange(field.name, e.target.value)}
          placeholder={field.placeholder}
          rows={field.rows || 4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>
    );
  }

  return (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {field.label}
        {field.helpText && (
          <span className="text-gray-500 text-xs ml-2">({field.helpText})</span>
        )}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(field.name, e.target.value)}
        placeholder={field.placeholder}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
}
