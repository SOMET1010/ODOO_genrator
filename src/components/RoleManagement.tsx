import React, { useState, useEffect } from 'react';
import { X, Users, Shield, Plus, Trash2, Loader, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface RoleManagementProps {
  isOpen: boolean;
  onClose: () => void;
}

interface User {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
}

interface UserWithRoles extends User {
  roles: Role[];
}

export default function RoleManagement({ isOpen, onClose }: RoleManagementProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && user) {
      checkAdminStatus();
      loadAvailableRoles();
      loadUsers();
    }
  }, [isOpen, user]);

  const checkAdminStatus = async () => {
    if (!user) return;

    try {
      const { data } = await supabase.rpc('is_admin', { user_id: user.id });
      setIsAdmin(data || false);
    } catch (err) {
      console.error('Error checking admin status:', err);
      setIsAdmin(false);
    }
  };

  const loadAvailableRoles = async () => {
    try {
      const { data, error } = await supabase
        .from('roles')
        .select('*')
        .order('name');

      if (error) throw error;
      setAvailableRoles(data || []);
    } catch (err) {
      console.error('Error loading roles:', err);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.rpc('get_all_users_with_roles');

      if (error) throw error;

      const formattedUsers = (data || []).map((user: any) => ({
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        created_at: user.created_at,
        roles: Array.isArray(user.roles) ? user.roles : [],
      }));

      setUsers(formattedUsers);
    } catch (err: any) {
      console.error('Error loading users:', err);
      setError(err.message || 'Impossible de charger les utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  const assignRole = async (userId: string, roleId: string) => {
    try {
      const { error } = await supabase.from('user_roles').insert({
        user_id: userId,
        role_id: roleId,
        assigned_by: user?.id,
      });

      if (error) throw error;
      await loadUsers();
    } catch (err: any) {
      console.error('Error assigning role:', err);
      setError(err.message || 'Impossible d\'assigner le rôle');
    }
  };

  const removeRole = async (userId: string, roleId: string) => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role_id', roleId);

      if (error) throw error;
      await loadUsers();
    } catch (err: any) {
      console.error('Error removing role:', err);
      setError(err.message || 'Impossible de retirer le rôle');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  if (!isAdmin) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Accès refusé</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>
          <p className="text-gray-600">
            Vous devez être administrateur pour accéder à cette fonctionnalité.
          </p>
          <button
            onClick={onClose}
            className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Shield className="text-blue-600" size={28} />
              <h2 className="text-2xl font-bold text-gray-900">Gestion des Utilisateurs et Rôles</h2>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher un utilisateur..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="animate-spin text-blue-600" size={32} />
            </div>
          ) : (
            <div className="space-y-4">
              {filteredUsers.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Users size={48} className="mx-auto mb-4 text-gray-400" />
                  <p>Aucun utilisateur trouvé</p>
                </div>
              ) : (
                filteredUsers.map((targetUser) => (
                  <div
                    key={targetUser.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {targetUser.full_name || 'Sans nom'}
                        </h3>
                        <p className="text-sm text-gray-600">{targetUser.email}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Membre depuis {new Date(targetUser.created_at).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-700">Rôles assignés:</p>
                        <div className="relative group">
                          <button
                            className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                          >
                            <Plus size={16} />
                            Assigner un rôle
                          </button>
                          <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                            {availableRoles
                              .filter(
                                (role) => !targetUser.roles.some((ur) => ur.id === role.id)
                              )
                              .map((role) => (
                                <button
                                  key={role.id}
                                  onClick={() => assignRole(targetUser.id, role.id)}
                                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm"
                                >
                                  {role.name}
                                </button>
                              ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {targetUser.roles.length === 0 ? (
                          <span className="text-sm text-gray-400 italic">Aucun rôle assigné</span>
                        ) : (
                          targetUser.roles.map((role) => (
                            <div
                              key={role.id}
                              className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                            >
                              <span>{role.name}</span>
                              <button
                                onClick={() => removeRole(targetUser.id, role.id)}
                                className="hover:text-blue-900"
                                title="Retirer ce rôle"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
