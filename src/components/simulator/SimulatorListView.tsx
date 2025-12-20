import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { OdooModel, OdooView } from '../../types/odoo';
import { SimulatorDataStore, Record } from '../../utils/simulatorDataStore';

interface SimulatorListViewProps {
  model: OdooModel;
  dataStore: SimulatorDataStore;
  onEdit: (recordId: number) => void;
  onCreate: () => void;
  view?: OdooView;
}

export default function SimulatorListView({
  model,
  dataStore,
  onEdit,
  onCreate,
  view,
}: SimulatorListViewProps) {
  const [records, setRecords] = useState<Record[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecords, setSelectedRecords] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadRecords();
  }, [model.name, dataStore]);

  const loadRecords = () => {
    const allRecords = dataStore.search(model.name);
    setRecords(allRecords);
  };

  const handleDelete = (recordId: number) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet enregistrement ?')) {
      dataStore.unlink(model.name, recordId);
      loadRecords();
      setSelectedRecords(new Set());
    }
  };

  const handleBulkDelete = () => {
    if (selectedRecords.size === 0) return;

    if (
      confirm(
        `Êtes-vous sûr de vouloir supprimer ${selectedRecords.size} enregistrement(s) ?`
      )
    ) {
      selectedRecords.forEach((id) => {
        dataStore.unlink(model.name, id);
      });
      loadRecords();
      setSelectedRecords(new Set());
    }
  };

  const toggleSelectRecord = (recordId: number) => {
    const newSelected = new Set(selectedRecords);
    if (newSelected.has(recordId)) {
      newSelected.delete(recordId);
    } else {
      newSelected.add(recordId);
    }
    setSelectedRecords(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedRecords.size === filteredRecords.length) {
      setSelectedRecords(new Set());
    } else {
      setSelectedRecords(new Set(filteredRecords.map((r) => r.id)));
    }
  };

  const getDisplayFields = () => {
    if (view && view.fields && view.fields.length > 0) {
      return model.fields.filter(field =>
        view.fields.includes(field.name) &&
        field.name !== 'id' &&
        !['one2many', 'many2many', 'binary'].includes(field.type)
      );
    }

    return model.fields
      .filter((field) => field.name !== 'id' && !['one2many', 'many2many', 'binary'].includes(field.type))
      .slice(0, 5);
  };

  const displayFields = getDisplayFields();

  const formatFieldValue = (record: Record, fieldName: string, fieldType: string): string => {
    const value = record[fieldName];

    if (value === null || value === undefined) return '-';

    switch (fieldType) {
      case 'boolean':
        return value ? '✓' : '✗';
      case 'date':
        return value ? new Date(value).toLocaleDateString('fr-FR') : '-';
      case 'datetime':
        return value
          ? new Date(value).toLocaleString('fr-FR', {
              dateStyle: 'short',
              timeStyle: 'short',
            })
          : '-';
      case 'float':
        return typeof value === 'number' ? value.toFixed(2) : value.toString();
      case 'many2one':
        return value ? `[${value}]` : '-';
      default:
        return value.toString();
    }
  };

  const filteredRecords = records.filter((record) => {
    if (!searchTerm) return true;

    return displayFields.some((field) => {
      const value = record[field.name];
      if (value === null || value === undefined) return false;
      return value.toString().toLowerCase().includes(searchTerm.toLowerCase());
    });
  });

  return (
    <div className="bg-white h-full flex flex-col">
      <div className="bg-white border-b border-gray-300 px-4 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">{model.description}</h2>
          <div className="flex gap-2">
            {selectedRecords.size > 0 && (
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1.5 bg-white border border-red-600 text-red-600 rounded hover:bg-red-50 font-medium flex items-center gap-1.5 transition-colors text-sm"
              >
                <Trash2 size={16} />
                Supprimer ({selectedRecords.size})
              </button>
            )}
            <button
              onClick={onCreate}
              className="px-3 py-1.5 bg-purple-700 text-white rounded hover:bg-purple-800 font-medium flex items-center gap-1.5 transition-colors text-sm"
            >
              <Plus size={16} />
              Nouveau
            </button>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 border-b border-gray-200 px-4 py-2">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-white">
        <table className="w-full">
          <thead className="bg-gray-100 sticky top-0 border-b border-gray-300">
            <tr>
              <th className="w-10 px-3 py-2 text-left">
                <input
                  type="checkbox"
                  checked={selectedRecords.size === filteredRecords.length && filteredRecords.length > 0}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                />
              </th>
              {displayFields.map((field) => (
                <th
                  key={field.name}
                  className="px-3 py-2 text-left text-xs font-semibold text-gray-700 tracking-wide"
                >
                  {field.label}
                </th>
              ))}
              <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 tracking-wide w-20">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {filteredRecords.length === 0 ? (
              <tr>
                <td
                  colSpan={displayFields.length + 2}
                  className="px-3 py-8 text-center text-gray-500 text-sm"
                >
                  {searchTerm
                    ? 'Aucun enregistrement trouvé'
                    : 'Aucun enregistrement. Cliquez sur "Nouveau" pour commencer.'}
                </td>
              </tr>
            ) : (
              filteredRecords.map((record) => (
                <tr
                  key={record.id}
                  className={`hover:bg-gray-50 cursor-pointer transition-colors ${
                    selectedRecords.has(record.id) ? 'bg-purple-50' : ''
                  }`}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest('button, input')) return;
                    onEdit(record.id);
                  }}
                >
                  <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selectedRecords.has(record.id)}
                      onChange={() => toggleSelectRecord(record.id)}
                      className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                  </td>
                  {displayFields.map((field) => (
                    <td key={field.name} className="px-3 py-2.5 text-sm text-gray-800">
                      {formatFieldValue(record, field.name, field.type)}
                    </td>
                  ))}
                  <td className="px-3 py-2.5 text-center" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => onEdit(record.id)}
                        className="p-1.5 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
                        title="Modifier"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-gray-200 px-4 py-2 bg-gray-50 flex items-center justify-between">
        <div className="text-xs text-gray-600">
          {filteredRecords.length} enregistrement(s)
          {searchTerm && ` (filtré de ${records.length})`}
        </div>
      </div>
    </div>
  );
}
