import type { ConditionOperator, Field, FieldCondition } from '../types';

const OPERATORS: { value: ConditionOperator; label: string }[] = [
    { value: 'equals', label: 'is' },
    { value: 'notEquals', label: 'is not' },
    { value: 'contains', label: 'includes' },
    { value: 'lessThan', label: 'is less than' },
    { value: 'isEmpty', label: 'is empty' },
    { value: 'isNotEmpty', label: 'is answered' },
];

interface Props {
    title: string;
    condition?: FieldCondition;
    fields: Field[];
    onChange: (condition: FieldCondition | undefined) => void;
}

export function ConditionEditor({ title, condition, fields, onChange }: Props) {
    const target = fields.find((f) => f.id === condition?.fieldId);
    const needsValue = condition?.operator !== 'isEmpty' && condition?.operator !== 'isNotEmpty';
    const operatorLabel = OPERATORS.find((o) => o.value === condition?.operator)?.label;

    function turnOnOrOff(on: boolean) {
        if (on) {
            onChange({ fieldId: fields[0].id, operator: 'equals', value: '' });
        } else {
            onChange(undefined);
        }
    }

    function update(changes: Partial<FieldCondition>) {
        if (condition) {
            onChange({ ...condition, ...changes });
        }
    }

    return (
        <div className="rule">
            <label className="checkbox">
                <input
                    type="checkbox"
                    checked={condition !== undefined}
                    disabled={fields.length === 0}
                    onChange={(e) => turnOnOrOff(e.target.checked)}
                />
                {title}
            </label>

            {fields.length === 0 && (
                <p className="field__hint">Add a field above this one to use a rule.</p>
            )}

            {condition && (
                <div className="rule__row">
                    <select
                        aria-label="Field"
                        value={condition.fieldId}
                        onChange={(e) => update({ fieldId: e.target.value, value: '' })}
                    >
                        {fields.map((field) => (
                            <option key={field.id} value={field.id}>{field.label}</option>
                        ))}
                    </select>

                    <select
                        aria-label="Condition"
                        value={condition.operator}
                        onChange={(e) => update({ operator: e.target.value as ConditionOperator })}
                    >
                        {OPERATORS.map((op) => (
                            <option key={op.value} value={op.value}>{op.label}</option>
                        ))}
                    </select>

                    {needsValue &&
                        (target?.options?.length ? (
                            <select
                                aria-label="Value"
                                value={condition.value ?? ''}
                                onChange={(e) => update({ value: e.target.value })}
                            >
                                <option value="">Choose…</option>
                                {target.options.map((option) => (
                                    <option key={option} value={option}>{option}</option>
                                ))}
                            </select>
                        ) : (
                            <input
                                aria-label="Value"
                                value={condition.value ?? ''}
                                onChange={(e) => update({ value: e.target.value })}
                            />
                        ))}
                </div>
            )}

            {condition && target && (
                <p className="field__hint">
                    {title} “{target.label}” {operatorLabel}
                    {needsValue && ` “${condition.value || '…'}”`}
                </p>
            )}
        </div>
    );
}