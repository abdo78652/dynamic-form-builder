import type { Field, FieldType } from '../types';
import { CHOICE_TYPES, fieldTypeLabel, newField } from './fieldFactory';
import { ConditionEditor } from './ConditionEditor';

interface Props {
    field: Field;
    ruleFields: Field[];
    onChange: (changes: Partial<Field>) => void;
}

const TYPES_WITH_PLACEHOLDER: FieldType[] = ['text', 'textarea', 'number', 'email', 'mobile', 'itsId'];
const CHILD_TYPES: FieldType[] = ['text', 'number', 'email', 'mobile', 'itsId', 'date'];

export function FieldProperties({ field, ruleFields, onChange }: Props) {
    const children = field.children ?? [];

    function updateChild(index: number, changes: Partial<Field>) {
        const updated = [...children];
        updated[index] = { ...updated[index], ...changes };
        onChange({ children: updated });
    }

    return (
        <div className="properties">

            <div className="field">
                <label htmlFor="p-label">Label</label>
                <input id="p-label" value={field.label} onChange={(e) => onChange({ label: e.target.value })} />
            </div>

            {TYPES_WITH_PLACEHOLDER.includes(field.type) && (
                <div className="field">
                    <label htmlFor="p-placeholder">Placeholder</label>
                    <input
                        id="p-placeholder"
                        value={field.placeholder ?? ''}
                        onChange={(e) => onChange({ placeholder: e.target.value })}
                    />
                </div>
            )}

            <label className="checkbox">
                <input
                    type="checkbox"
                    checked={Boolean(field.validation?.required)}
                    onChange={(e) => onChange({ validation: { ...field.validation, required: e.target.checked } })}
                />
                Required
            </label>
            <h3>Rules</h3>
            <ConditionEditor
                title="Show this field when"
                condition={field.showWhen}
                fields={ruleFields}
                onChange={(showWhen) => onChange({ showWhen })}
            />
            <ConditionEditor
                title="Make it required when"
                condition={field.requiredWhen}
                fields={ruleFields}
                onChange={(requiredWhen) => onChange({ requiredWhen })}
            />

            {CHOICE_TYPES.includes(field.type) && (
                <div className="field">
                    <label htmlFor="p-options">Options (one per line)</label>
                    <textarea
                        id="p-options"
                        rows={5}
                        value={(field.options ?? []).join('\n')}
                        onChange={(e) => onChange({ options: e.target.value.split('\n') })}
                    />
                </div>
            )}

            {field.type === 'group' && (
                <div className="child-editor">
                    <h3>Fields in each entry</h3>

                    {children.map((child, index) => (
                        <div key={child.id} className="child-editor__row">
                            <input
                                aria-label="Field label"
                                value={child.label}
                                onChange={(e) => updateChild(index, { label: e.target.value })}
                            />
                            <select
                                aria-label="Field type"
                                value={child.type}
                                onChange={(e) => updateChild(index, { type: e.target.value as FieldType })}
                            >
                                {CHILD_TYPES.map((type) => (
                                    <option key={type} value={type}>{fieldTypeLabel(type)}</option>
                                ))}
                            </select>
                            <button
                                type="button"
                                className="btn btn--small"
                                onClick={() => onChange({ children: children.filter((c) => c.id !== child.id) })}
                            >
                                Remove
                            </button>
                        </div>
                    ))}

                    <button
                        type="button"
                        className="btn btn--small"
                        onClick={() => onChange({ children: [...children, newField('text')] })}
                    >
                        + Add field
                    </button>
                </div>
            )}
        </div>
    );
}