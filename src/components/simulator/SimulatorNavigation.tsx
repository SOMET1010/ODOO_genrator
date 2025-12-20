import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Menu as MenuIcon, Home } from 'lucide-react';
import { OdooMenu, OdooModel } from '../../types/odoo';

interface SimulatorNavigationProps {
  menus: OdooMenu[];
  models: OdooModel[];
  onSelectModel: (model: OdooModel) => void;
  currentModel: OdooModel | null;
}

interface MenuItemProps {
  menu: OdooMenu;
  children: OdooMenu[];
  models: OdooModel[];
  onSelectModel: (model: OdooModel) => void;
  currentModel: OdooModel | null;
  level: number;
}

function MenuItem({ menu, children, models, onSelectModel, currentModel, level }: MenuItemProps) {
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = children.length > 0;

  const handleClick = () => {
    if (hasChildren) {
      setIsOpen(!isOpen);
    } else if (menu.action) {
      const model = models.find((m) => m.name.includes(menu.action || ''));
      if (model) {
        onSelectModel(model);
      }
    }
  };

  const isActive = currentModel && menu.action && currentModel.name.includes(menu.action);

  return (
    <div>
      <button
        onClick={handleClick}
        className={`w-full flex items-center gap-2 px-4 py-2 text-left hover:bg-gray-100 transition-colors ${
          isActive ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'
        }`}
        style={{ paddingLeft: `${(level + 1) * 16}px` }}
      >
        {hasChildren ? (
          isOpen ? (
            <ChevronDown size={16} className="flex-shrink-0" />
          ) : (
            <ChevronRight size={16} className="flex-shrink-0" />
          )
        ) : (
          <div className="w-4" />
        )}
        <span className="flex-1">{menu.name}</span>
      </button>
      {hasChildren && isOpen && (
        <div>
          {children.map((child) => (
            <MenuItem
              key={child.name}
              menu={child}
              children={[]}
              models={models}
              onSelectModel={onSelectModel}
              currentModel={currentModel}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SimulatorNavigation({
  menus,
  models,
  onSelectModel,
  currentModel,
}: SimulatorNavigationProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const buildMenuTree = () => {
    const menuMap = new Map<string, OdooMenu & { children: OdooMenu[] }>();

    menus.forEach((menu) => {
      menuMap.set(menu.name, { ...menu, children: [] });
    });

    const rootMenus: (OdooMenu & { children: OdooMenu[] })[] = [];

    menus.forEach((menu) => {
      const menuItem = menuMap.get(menu.name);
      if (!menuItem) return;

      if (menu.parent) {
        const parent = menuMap.get(menu.parent);
        if (parent) {
          parent.children.push(menuItem);
        } else {
          rootMenus.push(menuItem);
        }
      } else {
        rootMenus.push(menuItem);
      }
    });

    return rootMenus.sort((a, b) => a.sequence - b.sequence);
  };

  const menuTree = buildMenuTree();

  if (isCollapsed) {
    return (
      <div className="w-16 bg-gray-800 text-white flex flex-col items-center py-4">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 hover:bg-gray-700 rounded transition-colors"
        >
          <MenuIcon size={24} />
        </button>
      </div>
    );
  }

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Home size={20} />
          <h3 className="font-bold">Navigation</h3>
        </div>
        <button
          onClick={() => setIsCollapsed(true)}
          className="p-1 hover:bg-blue-800 rounded transition-colors"
        >
          <MenuIcon size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {menuTree.length === 0 ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            Aucun menu défini
          </div>
        ) : (
          <div className="py-2">
            {menuTree.map((menu) => (
              <MenuItem
                key={menu.name}
                menu={menu}
                children={menu.children}
                models={models}
                onSelectModel={onSelectModel}
                currentModel={currentModel}
                level={0}
              />
            ))}
          </div>
        )}

        <div className="border-t border-gray-200 mt-4 pt-2">
          <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
            Tous les modèles
          </div>
          {models.map((model) => (
            <button
              key={model.name}
              onClick={() => onSelectModel(model)}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors ${
                currentModel?.name === model.name
                  ? 'bg-blue-50 text-blue-600 font-semibold'
                  : 'text-gray-700'
              }`}
            >
              {model.description}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
