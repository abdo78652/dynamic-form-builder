import { Controller, get, useFormContext } from 'react-hook-form';
import { validateValue } from '../logic/form-logic';
import type { Field } from '../types';

interface Props {
    field: Field;
    name: string;
    required: boolean;
}

const CHOICE_TYPES = ['radio', 'checkbox', 'rating'];

function inputTypeFor(type: Field['type']): string {
    switch (type) {
        case 'email': return 'email';
        case 'date': return 'date';
        case 'number': return 'number';
        case 'mobile': return 'tel';
        default: return 'text';
    }
}

export function FieldInput({ field, name, required }: Props) {
    const { register, control, formState: { errors } } = useFormContext();

    const id = `f-${name.replace(/\./g, '-')}`;
    const errorId = `${id}-error`;
    const fieldError = get(errors, name) as { message?: string } | undefined;
    const error = fieldError?.message;
    const options = field.options ?? [];

    const validate = (value: unknown) => validateValue(field, value, required) ?? true;

    const a11y = {
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
    };

    let control_: React.ReactNode;

    switch (field.type) {
        case 'textarea':
            control_ = (
                <textarea id={id} rows={4} placeholder={field.placeholder} {...a11y} {...register(name, { validate })} />
            );
            break;

        case 'dropdown':
            control_ = (
                <select id={id} {...a11y} {...register(name, { validate })}>
                    <option value="">Select…</option>
                    {options.map((option) => (
                        <option key={option} value={option}>{option}</option>
                    ))}
                </select>
            );
            break;

        case 'multiselect':
            control_ = (
                <Controller
                    name={name}
                    control={control}
                    rules={{ validate }}
                    render={({ field: rhf }) => (
                        <select
                            id={id}
                            multiple
                            {...a11y}
                            value={(rhf.value as string[]) ?? []}
                            onBlur={rhf.onBlur}
                            onChange={(e) =>
                                rhf.onChange(Array.from(e.target.selectedOptions, (o) => o.value))
                            }
                        >
                            {options.map((option) => (
                                <option key={option} value={option}>{option}</option>
                            ))}
                        </select>
                    )}
                />
            );
            break;

        case 'radio':
            control_ = (
                <div className="choices">
                    {options.map((option) => (
                        <label key={option} className="choice">
                            <input type="radio" value={option} {...a11y} {...register(name, { validate })} />
                            {option}
                        </label>
                    ))}
                </div>
            );
            break;

        case 'rating': {
            const max = field.maxRating ?? 5;
            control_ = (
                <div className="choices rating">
                    {Array.from({ length: max }, (_, i) => String(i + 1)).map((value) => (
                        <label key={value} className="choice">
                            <input type="radio" value={value} {...a11y} {...register(name, { validate })} />
                            {value}
                        </label>
                    ))}
                </div>
            );
            break;
        }

        case 'checkbox':
            control_ = (
                <Controller
                    name={name}
                    control={control}
                    rules={{ validate }}
                    render={({ field: rhf }) => {
                        const selected = (rhf.value as string[]) ?? [];
                        const toggle = (option: string) =>
                            rhf.onChange(
                                selected.includes(option)
                                    ? selected.filter((v) => v !== option)
                                    : [...selected, option],
                            );
                        return (
                            <div className="choices">
                                {options.map((option) => (
                                    <label key={option} className="choice">
                                        <input
                                            type="checkbox"
                                            checked={selected.includes(option)}
                                            onChange={() => toggle(option)}
                                            onBlur={rhf.onBlur}
                                            {...a11y}
                                        />
                                        {option}
                                    </label>
                                ))}
                            </div>
                        );
                    }}
                />
            );
            break;

        default:
            control_ = (
                <input
                    id={id}
                    type={inputTypeFor(field.type)}
                    inputMode={field.type === 'itsId' || field.type === 'mobile' ? 'numeric' : undefined}
                    maxLength={field.type === 'itsId' ? 8 : field.type === 'mobile' ? 10 : undefined}
                    placeholder={field.placeholder}
                    {...a11y}
                    {...register(name, { validate })}
                />
            );
    }

    const labelText = (
        <>
            {field.label}
            {required && <span className="required-mark" aria-hidden="true"> *</span>}
        </>
    );

    if (CHOICE_TYPES.includes(field.type)) {
        return (
            <fieldset className="field">
                <legend>{labelText}</legend>
                {field.helpText && <span className="field__hint">{field.helpText}</span>}
                {control_}
                {error && <span id={errorId} className="field__error">{error}</span>}
            </fieldset>
        );
    }

    return (
        <div className="field">
            <label htmlFor={id}>{labelText}</label>
            {field.helpText && <span className="field__hint">{field.helpText}</span>}
            {control_}
            {error && <span id={errorId} className="field__error">{error}</span>}
        </div>
    );
}