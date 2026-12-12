import { useFieldArray, useFormContext } from 'react-hook-form';
import type { Field } from '../types';
import { emptyRow } from './defaults';
import { FieldInput } from './FieldInput';

export function GroupField({ field, required }: { field: Field; required: boolean }) {
    const { control } = useFormContext();
    const { fields: rows, append, remove } = useFieldArray({ control, name: field.id });
    const minRows = required ? 1 : 0;

    return (
        <fieldset className="group">
            <legend>
                {field.label}
                {required && <span className="required-mark" aria-hidden="true"> *</span>}
            </legend>
            {field.helpText && <p className="field__hint">{field.helpText}</p>}

            {rows.map((row, index) => (
                <div key={row.id} className="group__row">
                    <div className="group__row-header">
                        <strong>Entry {index + 1}</strong>
                        <button
                            type="button"
                            className="btn btn--small"
                            onClick={() => remove(index)}
                            disabled={rows.length <= minRows}
                        >
                            Remove
                        </button>
                    </div>
                    <div className="group__fields">
                        {(field.children ?? []).map((child) => (
                            <FieldInput
                                key={child.id}
                                field={child}
                                name={`${field.id}.${index}.${child.id}`}
                                required={Boolean(child.validation?.required)}
                            />
                        ))}
                    </div>
                </div>
            ))}

            <button type="button" className="btn" onClick={() => append(emptyRow(field))}>
                + Add entry
            </button>
        </fieldset>
    );
}