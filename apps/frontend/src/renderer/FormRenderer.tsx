import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { isRequired, isVisible, type Answers } from '../logic/form-logic';
import type { Form } from '../types';
import { FieldInput } from './FieldInput';
import { GroupField } from './GroupField';

interface Props {
    form: Form;
    defaultValues: Answers;
    onSubmit?: (answers: Answers) => Promise<void>; // no onSubmit = preview only
    submitLabel?: string;
}

export function FormRenderer({ form, defaultValues, onSubmit, submitLabel = 'Submit' }: Props) {
    const methods = useForm<Answers>({
        defaultValues,
        shouldUnregister: true,
        mode: 'onTouched',
    });
    const [serverError, setServerError] = useState('');

    const answers = methods.watch();

    async function submit(values: Answers) {
        if (!onSubmit) return;
        setServerError('');
        try {
            await onSubmit(values);
        } catch (err) {
            setServerError(err instanceof Error ? err.message : 'Could not submit the form');
        }
    }

    const { isSubmitting } = methods.formState;

    return (
        <FormProvider {...methods}>
            <form className="renderer" onSubmit={methods.handleSubmit(submit)} noValidate>
                {form.fields
                    .filter((field) => isVisible(field, answers))
                    .map((field) =>
                        field.type === 'group' ? (
                            <GroupField key={field.id} field={field} required={isRequired(field, answers)} />
                        ) : (
                            <FieldInput
                                key={field.id}
                                field={field}
                                name={field.id}
                                required={isRequired(field, answers)}
                            />
                        ),
                    )}

                {serverError && <p className="error-text" role="alert">{serverError}</p>}

                <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={isSubmitting || !onSubmit}
                >
                    {isSubmitting ? 'Submitting…' : submitLabel}
                </button>
            </form>
        </FormProvider>
    );
}