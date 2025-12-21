import React from 'react';
import { Edit, Trash2 } from 'lucide-react';
import { KnowledgeTag } from '../../types/knowledge';

interface TagListProps {
  tags: KnowledgeTag[];
  onEdit: (tag: KnowledgeTag) => void;
  onDelete: (id: string) => void;
}

export default function TagList({ tags, onEdit, onDelete }: TagListProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {tags.map((tag) => (
        <div
          key={tag.id}
          className="flex items-center gap-2 px-4 py-2 rounded-full text-white"
          style={{ backgroundColor: tag.color }}
        >
          <span className="font-medium">{tag.name}</span>
          <div className="flex gap-1">
            <button
              onClick={() => onEdit(tag)}
              className="p-1 hover:bg-white/20 rounded transition-colors"
            >
              <Edit className="w-3 h-3" />
            </button>
            <button
              onClick={() => onDelete(tag.id)}
              className="p-1 hover:bg-white/20 rounded transition-colors"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
