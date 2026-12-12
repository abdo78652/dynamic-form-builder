import type { Field, Form } from '../types';

export interface BuilderState {
    title: string;
    description: string;
    openAt?: string;
    closeAt?: string;
    fields: Field[];
    dirty: boolean;
}

type Settings = Pick<BuilderState, 'title' | 'description' | 'openAt' | 'closeAt'>;

export type BuilderAction =
    | { type: 'load'; form: Form }
    | { type: 'setSettings'; changes: Partial<Settings> }
    | { type: 'addField'; field: Field; afterId?: string }
    | { type: 'updateField'; id: string; changes: Partial<Field> }
    | { type: 'removeField'; id: string }
    | { type: 'moveField'; id: string; direction: -1 | 1 };

export const emptyBuilderState: BuilderState = {
    title: '',
    description: '',
    fields: [],
    dirty: false,
};

export function builderReducer(state: BuilderState, action: BuilderAction): BuilderState {
    switch (action.type) {
        case 'load':
            return {
                title: action.form.title,
                description: action.form.description ?? '',
                openAt: action.form.openAt,
                closeAt: action.form.closeAt,
                fields: action.form.fields,
                dirty: false,
            };

        case 'setSettings':
            return { ...state, ...action.changes, dirty: true };

        case 'addField': {
            const index = state.fields.findIndex((field) => field.id === action.afterId);
            const fields = [...state.fields];
            if (index >= 0) {
                fields.splice(index + 1, 0, action.field);
            } else {
                fields.push(action.field);
            }
            return { ...state, fields, dirty: true };
        }

        case 'updateField': {
            const fields = state.fields.map((field) =>
                field.id === action.id ? { ...field, ...action.changes } : field,
            );
            return { ...state, fields, dirty: true };
        }

        case 'removeField': {
            const fields = state.fields
                .filter((field) => field.id !== action.id)
                .map((field) => ({
                    ...field,
                    showWhen: field.showWhen?.fieldId === action.id ? undefined : field.showWhen,
                    requiredWhen: field.requiredWhen?.fieldId === action.id ? undefined : field.requiredWhen,
                }));
            return { ...state, fields, dirty: true };
        }

        case 'moveField': {
            const index = state.fields.findIndex((field) => field.id === action.id);
            const newIndex = index + action.direction;
            if (newIndex < 0 || newIndex >= state.fields.length) {
                return state;
            }
            const fields = [...state.fields];
            [fields[index], fields[newIndex]] = [fields[newIndex], fields[index]];
            return { ...state, fields, dirty: true };
        }

        default:
            return state;
    }
}

export function cleanFields(fields: Field[]): Field[] {
    return fields.map((field) => ({
        ...field,
        options: field.options?.filter((option) => option.trim() !== ''),
    }));
}

export interface BuilderHistory {
    past: BuilderState[];
    present: BuilderState;
    future: BuilderState[];
}

export type HistoryAction = BuilderAction | { type: 'undo' } | { type: 'redo' };

export const emptyHistory: BuilderHistory = {
    past: [],
    present: emptyBuilderState,
    future: [],
};

export function historyReducer(history: BuilderHistory, action: HistoryAction): BuilderHistory {
    const { past, present, future } = history;

    if (action.type === 'undo') {
        if (past.length === 0) return history;
        return {
            past: past.slice(0, -1),
            present: past[past.length - 1],
            future: [present, ...future],
        };
    }

    if (action.type === 'redo') {
        if (future.length === 0) return history;
        return {
            past: [...past, present],
            present: future[0],
            future: future.slice(1),
        };
    }

    const next = builderReducer(present, action);

    if (action.type === 'load') {
        return { past: [], present: next, future: [] };
    }

    return {
        past: [...past, present].slice(-50),
        present: next,
        future: [],
    };
}