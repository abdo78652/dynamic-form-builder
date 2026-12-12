import type { Answers } from '../logic/form-logic';
import type { AnswerValue, Field, Form, GroupRow } from '../types';

export function emptyRow(group: Field): GroupRow {
    return Object.fromEntries(
        (group.children ?? []).map((child) => [
            child.id,
            child.type === 'checkbox' || child.type === 'multiselect' ? [] : '',
        ]),
    );
}

function emptyValue(field: Field): AnswerValue {
    if (field.type === 'checkbox' || field.type === 'multiselect') return [];
    if (field.type === 'group') return field.validation?.required ? [emptyRow(field)] : [];
    return '';
}

export function buildDefaults(form: Form, itsId?: string): Answers {
    return Object.fromEntries(
        form.fields.map((field) => [
            field.id,
            field.type === 'itsId' && itsId ? itsId : emptyValue(field),
        ]),
    );
}