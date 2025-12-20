export interface WidgetInfo {
  name: string;
  fieldTypes: string[];
  description: string;
  minVersion: string;
  example: string;
  options?: WidgetOption[];
  bestFor: string;
}

export interface WidgetOption {
  name: string;
  type: 'boolean' | 'string' | 'integer' | 'object';
  description: string;
  default?: any;
}

export const odooWidgets: WidgetInfo[] = [
  {
    name: 'badge',
    fieldTypes: ['char', 'selection'],
    description: 'Display field as a colored badge/tag',
    minVersion: '18.0',
    example: '<field name="priority" widget="badge" decoration-info="priority == \'low\'" decoration-danger="priority == \'high\'"/>',
    bestFor: 'Status, priority, or category fields that need visual distinction',
  },
  {
    name: 'statusbar',
    fieldTypes: ['selection'],
    description: 'Display selection field as a status progression bar',
    minVersion: '17.0',
    example: '<field name="state" widget="statusbar" statusbar_visible="draft,confirmed,done" clickable="1"/>',
    options: [
      {
        name: 'statusbar_visible',
        type: 'string',
        description: 'Comma-separated list of visible states',
      },
      {
        name: 'clickable',
        type: 'boolean',
        description: 'Allow clicking to change state',
        default: false,
      },
    ],
    bestFor: 'Workflow states with clear progression',
  },
  {
    name: 'monetary',
    fieldTypes: ['float'],
    description: 'Display monetary values with currency symbol',
    minVersion: '17.0',
    example: '<field name="amount" widget="monetary" options="{\'currency_field\': \'currency_id\'}"/>',
    options: [
      {
        name: 'currency_field',
        type: 'string',
        description: 'Name of the currency field',
        default: 'currency_id',
      },
    ],
    bestFor: 'Any monetary amount field',
  },
  {
    name: 'percentage',
    fieldTypes: ['float', 'integer'],
    description: 'Display value as percentage',
    minVersion: '17.0',
    example: '<field name="completion" widget="percentage"/>',
    bestFor: 'Percentage values (0-100 or 0-1)',
  },
  {
    name: 'progressbar',
    fieldTypes: ['float', 'integer'],
    description: 'Visual progress bar',
    minVersion: '17.0',
    example: '<field name="progress" widget="progressbar"/>',
    bestFor: 'Progress indicators (0-100)',
  },
  {
    name: 'priority',
    fieldTypes: ['selection'],
    description: 'Star-based priority selector',
    minVersion: '17.0',
    example: '<field name="priority" widget="priority"/>',
    bestFor: 'Priority levels (typically 3-5 levels)',
  },
  {
    name: 'handle',
    fieldTypes: ['integer'],
    description: 'Drag handle for sequence ordering',
    minVersion: '17.0',
    example: '<field name="sequence" widget="handle"/>',
    bestFor: 'Sequence/ordering fields in list views',
  },
  {
    name: 'many2many_tags',
    fieldTypes: ['many2many'],
    description: 'Display many2many as colored tags',
    minVersion: '17.0',
    example: '<field name="tag_ids" widget="many2many_tags" options="{\'color_field\': \'color\', \'no_create_edit\': True}"/>',
    options: [
      {
        name: 'color_field',
        type: 'string',
        description: 'Field containing color value',
      },
      {
        name: 'no_create_edit',
        type: 'boolean',
        description: 'Disable inline creation',
        default: false,
      },
    ],
    bestFor: 'Tags, categories, skills, labels',
  },
  {
    name: 'many2one_avatar',
    fieldTypes: ['many2one'],
    description: 'Display many2one with avatar image',
    minVersion: '18.0',
    example: '<field name="user_id" widget="many2one_avatar"/>',
    bestFor: 'User or partner fields',
  },
  {
    name: 'many2one_avatar_user',
    fieldTypes: ['many2one'],
    description: 'Specialized avatar widget for res.users',
    minVersion: '18.0',
    example: '<field name="user_id" widget="many2one_avatar_user"/>',
    bestFor: 'res.users relations',
  },
  {
    name: 'image',
    fieldTypes: ['binary'],
    description: 'Display and edit images',
    minVersion: '17.0',
    example: '<field name="image" widget="image" options="{\'size\': [300, 300]}"/>',
    options: [
      {
        name: 'size',
        type: 'object',
        description: 'Max width and height [w, h]',
        default: [1024, 1024],
      },
      {
        name: 'preview_image',
        type: 'string',
        description: 'Field name for preview',
      },
    ],
    bestFor: 'Image fields',
  },
  {
    name: 'pdf_viewer',
    fieldTypes: ['binary'],
    description: 'Inline PDF viewer',
    minVersion: '17.0',
    example: '<field name="document" widget="pdf_viewer"/>',
    bestFor: 'PDF document fields',
  },
  {
    name: 'html',
    fieldTypes: ['html'],
    description: 'Rich text editor',
    minVersion: '17.0',
    example: '<field name="description" widget="html"/>',
    options: [
      {
        name: 'style-inline',
        type: 'boolean',
        description: 'Allow inline styling',
        default: false,
      },
    ],
    bestFor: 'Rich text content',
  },
  {
    name: 'date',
    fieldTypes: ['date'],
    description: 'Date picker',
    minVersion: '17.0',
    example: '<field name="start_date" widget="date"/>',
    bestFor: 'Date fields',
  },
  {
    name: 'datetime',
    fieldTypes: ['datetime'],
    description: 'Date and time picker',
    minVersion: '17.0',
    example: '<field name="start_datetime" widget="datetime"/>',
    bestFor: 'DateTime fields',
  },
  {
    name: 'daterange',
    fieldTypes: ['date', 'datetime'],
    description: 'Date range selector',
    minVersion: '18.0',
    example: '<field name="start_date" widget="daterange" options="{\'related_end_date\': \'end_date\'}"/>',
    options: [
      {
        name: 'related_end_date',
        type: 'string',
        description: 'End date field name',
      },
    ],
    bestFor: 'Start date in date range pairs',
  },
  {
    name: 'boolean',
    fieldTypes: ['boolean'],
    description: 'Checkbox',
    minVersion: '17.0',
    example: '<field name="active" widget="boolean"/>',
    bestFor: 'Boolean fields',
  },
  {
    name: 'toggle',
    fieldTypes: ['boolean'],
    description: 'Toggle switch',
    minVersion: '18.0',
    example: '<field name="is_published" widget="toggle"/>',
    bestFor: 'Boolean fields needing visual prominence',
  },
  {
    name: 'selection',
    fieldTypes: ['selection'],
    description: 'Dropdown selector',
    minVersion: '17.0',
    example: '<field name="type" widget="selection"/>',
    bestFor: 'Selection fields',
  },
  {
    name: 'radio',
    fieldTypes: ['selection'],
    description: 'Radio buttons',
    minVersion: '17.0',
    example: '<field name="type" widget="radio"/>',
    bestFor: 'Selection with few options (2-4)',
  },
  {
    name: 'text',
    fieldTypes: ['text'],
    description: 'Multi-line text input',
    minVersion: '17.0',
    example: '<field name="notes" widget="text"/>',
    bestFor: 'Multi-line text',
  },
  {
    name: 'email',
    fieldTypes: ['char'],
    description: 'Email input with validation',
    minVersion: '17.0',
    example: '<field name="email" widget="email"/>',
    bestFor: 'Email address fields',
  },
  {
    name: 'phone',
    fieldTypes: ['char'],
    description: 'Phone number input',
    minVersion: '17.0',
    example: '<field name="phone" widget="phone"/>',
    bestFor: 'Phone number fields',
  },
  {
    name: 'url',
    fieldTypes: ['char'],
    description: 'URL input with link',
    minVersion: '17.0',
    example: '<field name="website" widget="url"/>',
    bestFor: 'Website/URL fields',
  },
  {
    name: 'color',
    fieldTypes: ['integer'],
    description: 'Color picker',
    minVersion: '17.0',
    example: '<field name="color" widget="color"/>',
    bestFor: 'Color fields (integer)',
  },
  {
    name: 'mail_activity',
    fieldTypes: ['one2many'],
    description: 'Activity timeline widget',
    minVersion: '17.0',
    example: '<field name="activity_ids" widget="mail_activity"/>',
    bestFor: 'Activity tracking',
  },
  {
    name: 'one2many',
    fieldTypes: ['one2many'],
    description: 'Embedded list of related records',
    minVersion: '17.0',
    example: '<field name="line_ids" widget="one2many"/>',
    bestFor: 'One2many relations',
  },
  {
    name: 'section_and_note_one2many',
    fieldTypes: ['one2many'],
    description: 'One2many with section and note support',
    minVersion: '17.0',
    example: '<field name="order_line" widget="section_and_note_one2many"/>',
    bestFor: 'Lines with sections (like sale orders)',
  },
];

export function getWidgetsByFieldType(fieldType: string, minVersion = '17.0'): WidgetInfo[] {
  return odooWidgets.filter(
    w => w.fieldTypes.includes(fieldType) && parseFloat(w.minVersion) <= parseFloat(minVersion)
  );
}

export function getRecommendedWidget(fieldType: string, fieldName: string, version = '19.0'): WidgetInfo | null {
  const widgets = getWidgetsByFieldType(fieldType, version);

  const recommendations: Record<string, string> = {
    'state': 'statusbar',
    'stage': 'statusbar',
    'status': 'statusbar',
    'priority': 'priority',
    'email': 'email',
    'phone': 'phone',
    'website': 'url',
    'url': 'url',
    'amount': 'monetary',
    'price': 'monetary',
    'total': 'monetary',
    'progress': 'progressbar',
    'completion': 'progressbar',
    'image': 'image',
    'avatar': 'image',
    'tag': 'many2many_tags',
    'tags': 'many2many_tags',
    'category': 'many2many_tags',
    'user_id': 'many2one_avatar_user',
    'color': 'color',
  };

  for (const [key, widgetName] of Object.entries(recommendations)) {
    if (fieldName.toLowerCase().includes(key)) {
      const widget = widgets.find(w => w.name === widgetName);
      if (widget) return widget;
    }
  }

  return widgets[0] || null;
}

export function generateWidgetXML(
  fieldName: string,
  widget: WidgetInfo,
  options?: Record<string, any>
): string {
  let xml = `<field name="${fieldName}" widget="${widget.name}"`;

  if (options && Object.keys(options).length > 0) {
    const optionsStr = JSON.stringify(options).replace(/"/g, "'");
    xml += ` options="${optionsStr}"`;
  }

  xml += '/>';

  return xml;
}
