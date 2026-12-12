import type { AnswerValue, Field, GroupRow } from '../types';

function toText(value: string | string[] | undefined): string {
    if (value === undefined) return '';
    return Array.isArray(value) ? value.join(', ') : value;
}

export function formatAnswer(field: Field, value: AnswerValue | undefined): string {
    if (value === undefined) return '';

    if (field.type === 'group') {
        const rows = value as GroupRow[];
        return rows
            .map((row, index) => {
                const parts = (field.children ?? [])
                    .filter((child) => row[child.id] !== undefined)
                    .map((child) => `${child.label}: ${toText(row[child.id])}`);
                return `${index + 1}. ${parts.join(', ')}`;
            })
            .join('\n');
    }

    return toText(value as string | string[]);
}