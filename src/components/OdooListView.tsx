import React from 'react';
import { OdooModel, OdooField } from '../types/odoo';
import { Edit, Trash2, Check, X } from 'lucide-react';

interface OdooListViewProps {
  model: OdooModel;
  onEdit: (id: number) => void;
}

const generateSampleData = (model: OdooModel, count: number = 5) => {
  const data = [];
  for (let i = 1; i <= count; i++) {
    const record: any = { id: i };

    model.fields.forEach(field => {
      switch (field.type) {
        case 'char':
          record[field.name] = `${field.label} ${i}`;
          break;
        case 'text':
          record[field.name] = `Description détaillée pour l'enregistrement ${i}`;
          break;
        case 'integer':
          record[field.name] = Math.floor(Math.random() * 100);
          break;
        case 'float':
          record[field.name] = (Math.random() * 1000).toFixed(2);
          break;
        case 'boolean':
          record[field.name] = Math.random() > 0.5;
          break;
        case 'date':
          const date = new Date();
          date.setDate(date.getDate() + i);
          record[field.name] = date.toLocaleDateString('fr-FR');
          break;
        case 'datetime':
          const datetime = new Date();
          datetime.setDate(datetime.getDate() + i);
          record[field.name] = datetime.toLocaleString('fr-FR');
          break;
        case 'selection':
          record[field.name] = ['Brouillon', 'En cours', 'Terminé'][i % 3];
          break;
        case 'many2one':
          record[field.name] = `Référence ${i}`;
          break;
        default:
          record[field.name] = '-';
      }
    });

    data.push(record);
  }
  return data;
};

const renderFieldValue = (value: any, field: OdooField) => {
  if (value === null || value === undefined) return '-';

  if (field.type === 'boolean') {
    return value ? (
      <Check className="w-4 h-4 text-green-600" />
    ) : (
      <X className="w-4 h-4 text-gray-400" />
    );
  }

  if (field.type === 'float' && typeof value === 'number') {
    return value.toLocaleString('fr-FR', { minimumFractionDigits: 2 });
  }

  if (field.type === 'text' && value.length > 50) {
    return value.substring(0, 50) + '...';
  }

  return value;
};

export default function OdooListView({ model, onEdit }: OdooListViewProps) {
  const sampleData = generateSampleData(model);

  const displayFields = model.fields.slice(0, 5);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="px-6 py-3 text-left">
              <input type="checkbox" className="rounded" />
            </th>
            {displayFields.map((field) => (
              <th
                key={field.name}
                className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
              >
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </th>
            ))}
            <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sampleData.map((record) => (
            <tr
              key={record.id}
              className="hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => onEdit(record.id)}
            >
              <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                <input type="checkbox" className="rounded" />
              </td>
              {displayFields.map((field) => (
                <td key={field.name} className="px-6 py-4 text-sm text-gray-900">
                  {renderFieldValue(record[field.name], field)}
                </td>
              ))}
              <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => onEdit(record.id)}
                    className="text-[#714B67] hover:text-[#875A7B] p-1"
                    title="Modifier"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    className="text-red-600 hover:text-red-800 p-1"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-gray-200 px-6 py-3 flex items-center justify-between bg-gray-50">
        <div className="text-sm text-gray-600">
          {sampleData.length} enregistrement{sampleData.length > 1 ? 's' : ''}
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50" disabled>
            Précédent
          </button>
          <span className="text-sm text-gray-600">1-{sampleData.length} / {sampleData.length}</span>
          <button className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50" disabled>
            Suivant
          </button>
        </div>
      </div>
    </div>
  );
}
