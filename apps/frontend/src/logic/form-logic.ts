import type { AnswerValue, Field, FieldCondition, Form, GroupRow } from '../types';
export type Answers = Record<string, AnswerValue>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmpty(value: unknown): boolean {
    if (value === undefined || value === null) return true;
    if (typeof value === 'string') return value.trim() === '';
    if (Array.isArray(value)) return value.length === 0;
    return false;
}

export function isFormOpen(form: Form, now: Date): boolean {
    if (form.status !== 'published') return false;
    if (form.openAt && now < new Date(form.openAt)) return false;
    if (form.closeAt && now > new Date(form.closeAt)) return false;
    return true;
}

export function evaluateCondition(condition: FieldCondition, answers: Answers): boolean {
    const actual = answers[condition.fieldId];

    switch (condition.operator) {
        case 'isEmpty':
            return isEmpty(actual);
        case 'isNotEmpty':
            return !isEmpty(actual);
        case 'equals':
            return actual === condition.value;
        case 'notEquals':
            return actual !== condition.value;
        case 'contains':
            return Array.isArray(actual) && (actual as unknown[]).includes(condition.value);
        case 'lessThan':
            return (
                typeof actual === 'string' &&
                actual !== '' &&
                Number(actual) < Number(condition.value)
            );
        default:
            return false;
    }
}

export function isVisible(field: Field, answers: Answers): boolean {
    return !field.showWhen || evaluateCondition(field.showWhen, answers);
}

export function isRequired(field: Field, answers: Answers): boolean {
    if (field.validation?.required) return true;
    return field.requiredWhen ? evaluateCondition(field.requiredWhen, answers) : false;
}

export function validateValue(field: Field, value: unknown, required: boolean): string | null {
    if (isEmpty(value)) {
        return required ? `${field.label} is required` : null;
    }

    const text = typeof value === 'string' ? value.trim() : '';
    const rules = field.validation ?? { required: false, minLength: 0, maxLength: Infinity, min: -Infinity, max: Infinity };

    switch (field.type) {
        case 'text':
        case 'textarea':
            if (rules.minLength && text.length < rules.minLength) {
                return `${field.label} must be at least ${rules.minLength} characters`;
            }
            if (rules.maxLength && text.length > rules.maxLength) {
                return `${field.label} must be at most ${rules.maxLength} characters`;
            }
            return null;

        case 'number': {
            const num = Number(text);
            if (text === '' || Number.isNaN(num)) return `${field.label} must be a number`;
            if (rules.min !== undefined && num < rules.min) return `${field.label} must be at least ${rules.min}`;
            if (rules.max !== undefined && num > rules.max) return `${field.label} must be at most ${rules.max}`;
            return null;
        }

        case 'email':
            return EMAIL_PATTERN.test(text) ? null : 'Enter a valid email address';

        case 'mobile':
            return /^\d{10}$/.test(text) ? null : 'Mobile number must be exactly 10 digits';

        case 'itsId':
            return /^\d{8}$/.test(text) ? null : 'ITS ID must be exactly 8 digits';

        case 'date':
            return Number.isNaN(Date.parse(text)) ? 'Enter a valid date' : null;

        case 'rating': {
            const stars = Number(text);
            const max = field.maxRating ?? 5;
            return Number.isInteger(stars) && stars >= 1 && stars <= max
                ? null
                : `Choose a rating from 1 to ${max}`;
        }

        case 'dropdown':
        case 'radio':
            return field.options?.includes(text) ? null : `Choose a valid option for ${field.label}`;

        case 'checkbox':
        case 'multiselect':
            return Array.isArray(value) && value.every((v) => field.options?.includes(v as string))
                ? null
                : `Choose valid options for ${field.label}`;

        case 'group':
            return Array.isArray(value) ? null : `${field.label} is not valid`;

        default:
            return null;
    }
}

export function validateSubmission(form: Form, answers: Answers) {
    const errors: Record<string, string> = {};
    const cleaned: Answers = {};

    for (const field of form.fields) {
        if (!isVisible(field, answers)) continue;

        const value = answers[field.id];
        const error = validateValue(field, value, isRequired(field, answers));
        if (error) {
            errors[field.id] = error;
            continue;
        }
        if (isEmpty(value)) continue;

        if (field.type === 'group') {
            const rows: GroupRow[] = [];
            (value as GroupRow[]).forEach((row, index) => {
                const cleanRow: GroupRow = {};
                for (const child of field.children ?? []) {
                    const childValue = row?.[child.id];
                    const childError = validateValue(
                        child,
                        childValue,
                        Boolean(child.validation?.required),
                    );
                    if (childError) {
                        errors[`${field.id}.${index}.${child.id}`] = `Row ${index + 1}: ${childError}`;
                    } else if (!isEmpty(childValue)) {
                        cleanRow[child.id] = childValue as string | string[];
                    }
                }
                rows.push(cleanRow);
            });
            cleaned[field.id] = rows;
        } else {
            cleaned[field.id] = value as AnswerValue;
        }
    }

    return { errors, cleaned };
}