export interface KnowledgeArticle {
  id: string;
  title: string;
  category: 'migration' | 'features' | 'bestpractices' | 'tutorial';
  tags: string[];
  content: string;
  version: string;
}

export const v19KnowledgeArticles: KnowledgeArticle[] = [
  {
    id: 'v19-migration-guide',
    title: 'Guide Complet de Migration vers Odoo 19',
    category: 'migration',
    tags: ['migration', 'v19', 'upgrade'],
    version: '19.0',
    content: `# Guide de Migration vers Odoo 19

## Vue d'ensemble
Ce guide vous accompagne dans la migration de vos modules Odoo vers la version 19.

## Changements Critiques

### 1. Attribut states supprimé (CRITIQUE)
L'attribut \`states\` a été complètement supprimé des vues XML.

**Avant (v17/v18):**
\`\`\`xml
<field name="description" states="draft,confirmed"/>
<button name="action_confirm" states="draft"/>
\`\`\`

**Après (v19):**
\`\`\`xml
<field name="description" invisible="state not in ['draft', 'confirmed']"/>
<button name="action_confirm" invisible="state != 'draft'"/>
\`\`\`

### 2. Pattern Command pour les Relations
Les opérations sur les relations utilisent maintenant la classe Command.

**Avant:**
\`\`\`python
record.line_ids = [(0, 0, {'name': 'New Line'})]
record.tag_ids = [(6, 0, tag_ids)]
record.line_ids = [(2, line_id)]
\`\`\`

**Après:**
\`\`\`python
from odoo import Command

record.line_ids = [Command.create({'name': 'New Line'})]
record.tag_ids = [Command.set(tag_ids)]
record.line_ids = [Command.delete(line_id)]
\`\`\`

### 3. filtered_domain() pour la Performance
Utilisez \`filtered_domain()\` au lieu de lambda pour de meilleures performances.

**Avant:**
\`\`\`python
done_records = records.filtered(lambda r: r.state == 'done')
\`\`\`

**Après:**
\`\`\`python
done_records = records.filtered_domain([('state', '=', 'done')])
\`\`\`

## Checklist de Migration

- [ ] Remplacer tous les attributs \`states\` par \`invisible\`
- [ ] Convertir les opérations tuple vers Command pattern
- [ ] Ajouter l'import \`from odoo import Command\`
- [ ] Remplacer \`filtered(lambda)\` par \`filtered_domain()\`
- [ ] Supprimer \`statusbar_colors\`
- [ ] Supprimer l'attribut \`colors\` des vues tree
- [ ] Ajouter \`sample="1"\` aux vues kanban
- [ ] Tester en environnement de développement

## Ressources
- Documentation Odoo 19: https://www.odoo.com/documentation/19.0/
- Notes de version: https://www.odoo.com/odoo-19
`,
  },
  {
    id: 'v19-command-pattern',
    title: 'Maîtriser le Pattern Command en Odoo 19',
    category: 'features',
    tags: ['v19', 'command', 'orm'],
    version: '19.0',
    content: `# Pattern Command en Odoo 19

## Introduction
Le pattern Command remplace l'ancien système de tuples pour manipuler les relations.

## Toutes les Commandes Disponibles

### Command.create(values_dict)
Crée un nouvel enregistrement lié.

\`\`\`python
order.line_ids = [
    Command.create({
        'product_id': product.id,
        'quantity': 5,
        'price_unit': 100.0
    })
]
\`\`\`

### Command.update(id, values_dict)
Met à jour un enregistrement existant.

\`\`\`python
order.line_ids = [
    Command.update(line.id, {
        'quantity': 10
    })
]
\`\`\`

### Command.delete(id)
Supprime et détruit un enregistrement.

\`\`\`python
order.line_ids = [Command.delete(line_to_remove.id)]
\`\`\`

### Command.unlink(id)
Retire la relation sans supprimer l'enregistrement.

\`\`\`python
record.tag_ids = [Command.unlink(tag.id)]
\`\`\`

### Command.link(id)
Ajoute une relation existante (many2many).

\`\`\`python
record.tag_ids = [Command.link(existing_tag.id)]
\`\`\`

### Command.clear()
Supprime toutes les relations.

\`\`\`python
record.tag_ids = [Command.clear()]
\`\`\`

### Command.set(ids_list)
Remplace toutes les relations par une nouvelle liste.

\`\`\`python
record.tag_ids = [Command.set([tag1.id, tag2.id, tag3.id])]
\`\`\`

## Exemples Pratiques

### Créer une commande avec des lignes
\`\`\`python
order = self.env['sale.order'].create({
    'partner_id': partner.id,
    'order_line': [
        Command.create({
            'product_id': product1.id,
            'quantity': 2,
        }),
        Command.create({
            'product_id': product2.id,
            'quantity': 1,
        }),
    ]
})
\`\`\`

### Mettre à jour des lignes existantes
\`\`\`python
order.write({
    'order_line': [
        Command.update(line1.id, {'quantity': 5}),
        Command.delete(line2.id),
        Command.create({'product_id': product3.id, 'quantity': 3}),
    ]
})
\`\`\`

### Gérer des tags many2many
\`\`\`python
# Remplacer tous les tags
record.tag_ids = [Command.set(new_tag_ids)]

# Ajouter un tag
record.tag_ids = [Command.link(new_tag.id)]

# Retirer un tag
record.tag_ids = [Command.unlink(tag_to_remove.id)]

# Tout supprimer
record.tag_ids = [Command.clear()]
\`\`\`

## Avantages
- **Lisibilité**: Code plus clair et expressif
- **Maintenabilité**: Intention explicite
- **IDE Support**: Meilleure auto-complétion
- **Type Safety**: Moins d'erreurs de typage
`,
  },
  {
    id: 'v19-widgets',
    title: 'Guide des Widgets Modernes Odoo 19',
    category: 'features',
    tags: ['v19', 'widgets', 'views'],
    version: '19.0',
    content: `# Widgets Odoo 19

## Widgets Nouveaux et Améliorés

### Badge Widget
Affiche les valeurs comme des badges colorés.

\`\`\`xml
<field name="priority" widget="badge"
       decoration-info="priority == 'low'"
       decoration-warning="priority == 'medium'"
       decoration-danger="priority == 'high'"/>
\`\`\`

### Toggle Switch
Remplace les checkboxes pour un meilleur visuel.

\`\`\`xml
<field name="is_published" widget="toggle"/>
\`\`\`

### Statusbar Amélioré
Barre de statut cliquable avec meilleure UX.

\`\`\`xml
<field name="state" widget="statusbar"
       statusbar_visible="draft,confirmed,done"
       clickable="1"/>
\`\`\`

### Many2one Avatar
Affiche un avatar pour les relations utilisateur/partenaire.

\`\`\`xml
<field name="user_id" widget="many2one_avatar_user"/>
<field name="partner_id" widget="many2one_avatar"/>
\`\`\`

### Many2many Tags avec Couleur
Tags avec support de couleur.

\`\`\`xml
<field name="tag_ids" widget="many2many_tags"
       options="{'color_field': 'color'}"/>
\`\`\`

### Progressbar
Barre de progression visuelle.

\`\`\`xml
<field name="completion_rate" widget="progressbar"/>
\`\`\`

### Monetary
Affichage monétaire avec symbole de devise.

\`\`\`xml
<field name="amount_total" widget="monetary"
       options="{'currency_field': 'currency_id'}"/>
\`\`\`

## Widgets par Type de Champ

### Champs Char
- \`email\`: Validation et format email
- \`phone\`: Format téléphone
- \`url\`: Lien cliquable
- \`badge\`: Badge coloré

### Champs Boolean
- \`boolean\`: Checkbox standard
- \`toggle\`: Switch moderne

### Champs Selection
- \`selection\`: Dropdown
- \`radio\`: Boutons radio
- \`statusbar\`: Barre de progression
- \`priority\`: Étoiles de priorité
- \`badge\`: Badge coloré

### Champs Relation
- \`many2one_avatar\`: Avatar pour partenaires
- \`many2one_avatar_user\`: Avatar pour utilisateurs
- \`many2many_tags\`: Tags colorés
- \`many2many_checkboxes\`: Checkboxes multiples

### Champs Numériques
- \`monetary\`: Montant avec devise
- \`percentage\`: Pourcentage
- \`progressbar\`: Barre de progression
- \`handle\`: Poignée de tri

## Meilleures Pratiques

1. **Choisir le bon widget**: Sélectionnez selon le contexte
2. **Options pertinentes**: Configurez pour l'UX optimale
3. **Cohérence**: Utilisez les mêmes widgets pour les mêmes types de données
4. **Performance**: Évitez les widgets lourds dans les listes
5. **Mobile**: Testez sur mobile (certains widgets sont plus adaptés)
`,
  },
  {
    id: 'v19-performance',
    title: 'Optimiser les Performances en Odoo 19',
    category: 'bestpractices',
    tags: ['v19', 'performance', 'optimization'],
    version: '19.0',
    content: `# Optimisation des Performances Odoo 19

## Techniques Clés

### 1. filtered_domain() vs filtered()
**Impact**: 3-5x plus rapide sur les gros recordsets

\`\`\`python
# ❌ Lent
done_records = records.filtered(lambda r: r.state == 'done' and r.active)

# ✅ Rapide
done_records = records.filtered_domain([
    ('state', '=', 'done'),
    ('active', '=', True)
])
\`\`\`

### 2. Opérations par Lot
**Impact**: 10x plus rapide

\`\`\`python
# ❌ Lent - écrit un par un
for record in records:
    record.state = 'done'

# ✅ Rapide - écrit en une fois
records.write({'state': 'done'})
\`\`\`

### 3. Prefetch des Relations
**Impact**: Réduit drastiquement les requêtes SQL

\`\`\`python
# ❌ Lent - N+1 queries
for order in orders:
    print(order.partner_id.name)  # Une requête par itération

# ✅ Rapide - 1 query
orders.mapped('partner_id')  # Prefetch
for order in orders:
    print(order.partner_id.name)  # Pas de requête
\`\`\`

### 4. read_group au lieu de Boucles
**Impact**: 1 requête au lieu de N

\`\`\`python
# ❌ Lent
totals = {}
for category in categories:
    totals[category] = sum(
        products.filtered(lambda p: p.category_id == category).mapped('quantity')
    )

# ✅ Rapide
results = self.env['product'].read_group(
    [('id', 'in', products.ids)],
    ['quantity:sum'],
    ['category_id']
)
\`\`\`

### 5. Champs Calculés avec store=True
**Impact**: Évite les recalculs

\`\`\`python
# Pour les champs fréquemment lus
@api.depends('line_ids.price_total')
def _compute_amount_total(self):
    for order in self:
        order.amount_total = sum(order.line_ids.mapped('price_total'))

amount_total = fields.Float(compute='_compute_amount_total', store=True)
\`\`\`

### 6. Index sur les Champs de Recherche
\`\`\`python
# Ajouter index=True sur les champs souvent utilisés en recherche
reference = fields.Char('Reference', index=True)
partner_id = fields.Many2one('res.partner', index=True)
\`\`\`

## Checklist d'Optimisation

- [ ] Utiliser \`filtered_domain()\` pour les filtres simples
- [ ] Remplacer les boucles avec write() par write() sur recordset
- [ ] Prefetch les relations avant les boucles
- [ ] Utiliser \`read_group()\` pour les agrégations
- [ ] Ajouter \`store=True\` aux computed fields fréquents
- [ ] Indexer les champs de recherche/filtrage
- [ ] Limiter les résultats avec \`limit=\`
- [ ] Éviter les recherches dans des boucles
- [ ] Utiliser \`exists()\` au lieu de \`search(... limit=1)\`

## Mesure des Performances

### Activer le mode debug
\`\`\`python
import logging
_logger = logging.getLogger(__name__)

import time
start = time.time()
# votre code
_logger.info(f"Executed in {time.time() - start:.2f}s")
\`\`\`

### Profiler SQL
Activez le log SQL dans odoo.conf:
\`\`\`
log_level = debug_sql
\`\`\`
`,
  },
  {
    id: 'v19-security',
    title: 'Sécurité et Permissions en Odoo 19',
    category: 'bestpractices',
    tags: ['v19', 'security', 'rls'],
    version: '19.0',
    content: `# Sécurité en Odoo 19

## Record Rules (RLS)

### Principes de Base
Les record rules filtrent les enregistrements accessibles selon l'utilisateur.

\`\`\`xml
<record id="rule_own_records" model="ir.rule">
    <field name="name">User can only see own records</field>
    <field name="model_id" ref="model_my_model"/>
    <field name="domain_force">[('user_id', '=', user.id)]</field>
    <field name="groups" eval="[(4, ref('base.group_user'))]"/>
</record>
\`\`\`

### Règles Multi-Company
\`\`\`xml
<record id="rule_company" model="ir.rule">
    <field name="name">Multi-company rule</field>
    <field name="model_id" ref="model_my_model"/>
    <field name="domain_force">[
        '|',
            ('company_id', '=', False),
            ('company_id', 'in', company_ids)
    ]</field>
</record>
\`\`\`

## Access Rights (ACL)

### Structure CSV
\`\`\`csv
id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink
access_model_user,model_user,model_my_model,base.group_user,1,1,1,0
access_model_manager,model_manager,model_my_model,group_manager,1,1,1,1
\`\`\`

### Principe de Moindre Privilège
- Donnez uniquement les permissions nécessaires
- Séparez user et manager
- Utilisez des groupes implied pour l'héritage

## Field Level Security

### Champs Readonly Conditionnels
\`\`\`python
name = fields.Char('Name', readonly=True, states={'draft': [('readonly', False)]})
\`\`\`

### Champs Invisibles selon Groupe
\`\`\`xml
<field name="cost_price" groups="product.group_product_manager"/>
\`\`\`

## Meilleures Pratiques

1. **Toujours définir des record rules**
2. **Tester avec différents utilisateurs**
3. **Utiliser \`sudo()\` avec précaution**
4. **Logger les accès sensibles**
5. **Valider côté serveur (jamais seulement client)**

## Checklist Sécurité

- [ ] Record rules définis pour tous les modèles
- [ ] ACL configurés par rôle
- [ ] Champs sensibles protégés
- [ ] Tests avec différents profils
- [ ] Pas de \`sudo()\` inutile
- [ ] Validation côté serveur
- [ ] Logs d'audit pour actions critiques
`,
  },
];

export function getV19Articles(): KnowledgeArticle[] {
  return v19KnowledgeArticles;
}

export function getArticleById(id: string): KnowledgeArticle | undefined {
  return v19KnowledgeArticles.find(a => a.id === id);
}

export function getArticlesByCategory(category: string): KnowledgeArticle[] {
  return v19KnowledgeArticles.filter(a => a.category === category);
}

export function searchArticles(query: string): KnowledgeArticle[] {
  const lowerQuery = query.toLowerCase();
  return v19KnowledgeArticles.filter(
    a =>
      a.title.toLowerCase().includes(lowerQuery) ||
      a.tags.some(t => t.toLowerCase().includes(lowerQuery)) ||
      a.content.toLowerCase().includes(lowerQuery)
  );
}
