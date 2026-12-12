import type { Field, FieldType } from '../types';

export const FIELD_TYPES: { type: FieldType; label: string }[] = [
    { type: 'text', label: 'Text' },
    { type: 'textarea', label: 'Text area' },
    { type: 'number', label: 'Number' },
    { type: 'email', label: 'Email' },
    { type: 'mobile', label: 'Mobile' },
    { type: 'itsId', label: 'ITS ID' },
    { type: 'date', label: 'Date' },
    { type: 'dropdown', label: 'Dropdown' },
    { type: 'radio', label: 'Radio' },
    { type: 'checkbox', label: 'Checkbox' },
    { type: 'multiselect', label: 'Multi-select' },
    { type: 'rating', label: 'Rating' },
    { type: 'group', label: 'Repeatable group' },
];

export const PALETTE: { title: string; types: FieldType[] }[] = [
    { title: 'Basic', types: ['text', 'textarea', 'number', 'email', 'mobile', 'itsId', 'date'] },
    { title: 'Choice', types: ['dropdown', 'radio', 'checkbox', 'multiselect', 'rating'] },
    { title: 'Advanced', types: ['group'] },
];

export const CHOICE_TYPES: FieldType[] = ['dropdown', 'radio', 'checkbox', 'multiselect'];

export function fieldTypeLabel(type: FieldType): string {
    const found = FIELD_TYPES.find((item) => item.type === type);
    return found ? found.label : type;
}

export function newId(): string {
    return `f_${crypto.randomUUID().slice(0, 8)}`;
}

export function newField(type: FieldType): Field {
    const field: Field = { id: newId(), type, label: fieldTypeLabel(type), validation: {} };
    if (CHOICE_TYPES.includes(type)) {
        field.options = ['Option 1', 'Option 2'];
    }
    if (type === 'group') {
        field.children = [newField('text')];
    }
    return field;
}

export function copyField(field: Field): Field {
    return {
        ...field,
        id: newId(),
        label: `${field.label} (copy)`,
        showWhen: undefined,
        requiredWhen: undefined,
        children: field.children?.map((child) => ({ ...child, id: newId() })),
    };
}