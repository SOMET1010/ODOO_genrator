export function extractDependencies(text: string): string[] {
  const deps = ['base'];

  const keywords = {
    'sale': ['vente', 'sales', 'commande', 'order'],
    'purchase': ['achat', 'purchase'],
    'stock': ['stock', 'inventaire', 'inventory', 'warehouse'],
    'account': ['comptabilité', 'accounting', 'facture', 'invoice', 'paiement', 'payment'],
    'hr': ['rh', 'ressources humaines', 'hr', 'employee', 'employé', 'paie', 'payroll'],
    'crm': ['crm', 'client', 'prospect', 'lead'],
    'project': ['projet', 'project', 'tâche', 'task'],
  };

  const lowerText = text.toLowerCase();
  for (const [dep, keywordsList] of Object.entries(keywords)) {
    if (keywordsList.some(kw => lowerText.includes(kw))) {
      deps.push(dep);
    }
  }

  return [...new Set(deps)];
}
