import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { formsApi } from '../api/forms';
import { submissionsApi } from '../api/submissions';
import { useAuth } from '../auth/AuthContext';
import { isFormOpen, type Answers } from '../logic/form-logic';
import { buildDefaults } from '../renderer/defaults';
import { FormRenderer } from '../renderer/FormRenderer';
import type { Form } from '../types';
import { ArrowLeft } from 'lucide-react';

export function FillFormPage() {
    const { formId = '' } = useParams();
    const { user } = useAuth();
    const [form, setForm] = useState<Form | null>(null);
    const [error, setError] = useState('');
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        let cancelled = false;
        formsApi
            .get(formId)
            .then((data) => {
                if (!cancelled) setForm(data);
            })
            .catch((err) => {
                if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load the form');
            });
        return () => {
            cancelled = true;
        };
    }, [formId]);

    async function handleSubmit(answers: Answers) {
        await submissionsApi.create(formId, answers);
        setSubmitted(true);
    }

    if (error) return <p className="notice">{error}</p>;
    if (!form) return <p className="muted">Loading…</p>;

    if (submitted) {
        return (
            <div className="card confirmation" role="status">
                <h1>Thank you!</h1>
                <p>
                    Your response to <strong>{form.title}</strong> has been submitted.
                </p>
                <Link to="/available" className="btn btn--primary">
                    Back to available forms
                </Link>
            </div>
        );
    }

    if (!isFormOpen(form, new Date())) {
        return <p className="notice">This form is not accepting responses right now.</p>;
    }

    return (
        <section>
            <div className="page-header">
                <div className="builder__title">
                    <Link to="/available" className="icon-btn" aria-label="Back to available forms" title="Back">
                        <ArrowLeft size={20} aria-hidden="true" />
                    </Link>
                    <h1>{form.title}</h1>
                </div>
                {form.description && <p>{form.description}</p>}
            </div>
            <div className="card renderer-card">
                <FormRenderer
                    form={form}
                    defaultValues={buildDefaults(form, user?.itsId)}
                    onSubmit={handleSubmit}
                />
            </div>
        </section>
    );
}