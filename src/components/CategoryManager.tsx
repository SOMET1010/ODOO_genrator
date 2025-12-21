import React, { useState, useEffect } from 'react';
import { Plus, Folder, Tag as TagIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { KnowledgeCategory, KnowledgeTag } from '../types/knowledge';
import CategoryManagerHeader from './category/CategoryManagerHeader';
import CategoryForm from './category/CategoryForm';
import CategoryList from './category/CategoryList';
import TagForm from './category/TagForm';
import TagList from './category/TagList';

interface CategoryManagerProps {
  onBack: () => void;
}

const iconOptions = [
  'BookOpen', 'Rocket', 'GraduationCap', 'Award', 'AlertCircle',
  'Code', 'HelpCircle', 'Settings', 'Shield', 'Zap',
  'FileText', 'Database', 'Terminal', 'Package'
];

export default function CategoryManager({ onBack }: CategoryManagerProps) {
  const [categories, setCategories] = useState<KnowledgeCategory[]>([]);
  const [tags, setTags] = useState<KnowledgeTag[]>([]);
  const [editingCategory, setEditingCategory] = useState<KnowledgeCategory | null>(null);
  const [editingTag, setEditingTag] = useState<KnowledgeTag | null>(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showTagForm, setShowTagForm] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    icon: 'BookOpen',
    color: '#3b82f6',
    display_order: 0
  });
  const [tagForm, setTagForm] = useState({
    name: '',
    color: '#6b7280'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [categoriesData, tagsData] = await Promise.all([
      supabase.from('knowledge_categories').select('*').order('display_order'),
      supabase.from('knowledge_tags').select('*').order('name')
    ]);

    setCategories(categoriesData.data || []);
    setTags(tagsData.data || []);
  };

  const handleSaveCategory = async () => {
    if (!categoryForm.name.trim()) return;

    try {
      if (editingCategory) {
        await supabase
          .from('knowledge_categories')
          .update(categoryForm)
          .eq('id', editingCategory.id);
      } else {
        await supabase.from('knowledge_categories').insert(categoryForm);
      }

      resetCategoryForm();
      loadData();
    } catch (error) {
      console.error('Error saving category:', error);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette catégorie?')) return;

    try {
      await supabase.from('knowledge_categories').delete().eq('id', id);
      loadData();
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const handleEditCategory = (category: KnowledgeCategory) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      description: category.description,
      icon: category.icon,
      color: category.color,
      display_order: category.display_order
    });
    setShowCategoryForm(true);
  };

  const resetCategoryForm = () => {
    setEditingCategory(null);
    setCategoryForm({
      name: '',
      description: '',
      icon: 'BookOpen',
      color: '#3b82f6',
      display_order: 0
    });
    setShowCategoryForm(false);
  };

  const handleSaveTag = async () => {
    if (!tagForm.name.trim()) return;

    try {
      if (editingTag) {
        await supabase
          .from('knowledge_tags')
          .update(tagForm)
          .eq('id', editingTag.id);
      } else {
        await supabase.from('knowledge_tags').insert(tagForm);
      }

      resetTagForm();
      loadData();
    } catch (error) {
      console.error('Error saving tag:', error);
    }
  };

  const handleDeleteTag = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce tag?')) return;

    try {
      await supabase.from('knowledge_tags').delete().eq('id', id);
      loadData();
    } catch (error) {
      console.error('Error deleting tag:', error);
    }
  };

  const handleEditTag = (tag: KnowledgeTag) => {
    setEditingTag(tag);
    setTagForm({
      name: tag.name,
      color: tag.color
    });
    setShowTagForm(true);
  };

  const resetTagForm = () => {
    setEditingTag(null);
    setTagForm({
      name: '',
      color: '#6b7280'
    });
    setShowTagForm(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <CategoryManagerHeader onBack={onBack} />

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Folder className="w-6 h-6 text-blue-600" />
                <h2 className="text-2xl font-bold text-slate-900">Catégories</h2>
              </div>
              <button
                onClick={() => setShowCategoryForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Nouvelle
              </button>
            </div>

            {showCategoryForm && (
              <CategoryForm
                categoryForm={categoryForm}
                editingCategory={editingCategory}
                iconOptions={iconOptions}
                onFormChange={setCategoryForm}
                onSave={handleSaveCategory}
                onCancel={resetCategoryForm}
              />
            )}

            <CategoryList
              categories={categories}
              onEdit={handleEditCategory}
              onDelete={handleDeleteCategory}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TagIcon className="w-6 h-6 text-green-600" />
                <h2 className="text-2xl font-bold text-slate-900">Tags</h2>
              </div>
              <button
                onClick={() => setShowTagForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Nouveau
              </button>
            </div>

            {showTagForm && (
              <TagForm
                tagForm={tagForm}
                editingTag={editingTag}
                onFormChange={setTagForm}
                onSave={handleSaveTag}
                onCancel={resetTagForm}
              />
            )}

            <TagList
              tags={tags}
              onEdit={handleEditTag}
              onDelete={handleDeleteTag}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
