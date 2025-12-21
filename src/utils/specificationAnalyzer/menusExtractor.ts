export function extractMenus(text: string, moduleName?: string | null): any[] {
  const menus: any[] = [];

  const menuPatterns = [
    /(?:menu|navigation)\s*:?\s*([^\n]+)/gi,
    /^[-•*]\s*([A-Z][^:\n]+(?:\s*>\s*[A-Z][^:\n]+)*)/gm,
  ];

  for (const pattern of menuPatterns) {
    const matches = Array.from(text.matchAll(pattern));
    for (const match of matches) {
      const menuText = match[1].trim();
      if (menuText.length > 3 && menuText.length < 100) {
        menus.push({
          name: menuText,
          sequence: (menus.length + 1) * 10
        });
      }
    }
  }

  if (menus.length === 0) {
    const defaultMenuName = moduleName || 'Principal';
    menus.push({
      name: defaultMenuName,
      sequence: 10
    });
  }

  return menus.slice(0, 10);
}
