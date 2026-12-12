import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { formsApi } from '../api/forms';
import { submissionsApi } from '../api/submissions';
import type { Form } from '../types';

export function AvailableFormsPage() {
    const [forms, setForms] = useState<Form[]>([]);
    const [submittedIds, setSubmittedIds] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;
        Promise.all([formsApi.available(), submissionsApi.mine()])
            .then(([availableForms, mine]) => {
                if (cancelled) return;
                setForms(availableForms);
                setSubmittedIds(new Set(mine.map((s) => s.formId)));
            })
            .catch((err) => {
                if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load forms');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <section>
            <div className="page-header">
                <h1>Available forms</h1>
                <p>Forms that are open for responses.</p>
            </div>

            {error && <p className="error-text" role="alert">{error}</p>}

            {loading ? (
                <p className="muted">Loading…</p>
            ) : forms.length === 0 ? (
                <p className="notice">No forms are open right now.</p>
            ) : (
                <div className="form-grid">
                    {forms.map((form) => (
                        <article key={form.id} className="card form-card">
                            <h2>{form.title}</h2>
                            {form.description && <p className="muted">{form.description}</p>}
                            {submittedIds.has(form.id) ? (
                                <span className="badge badge--success">Submitted</span>
                            ) : (
                                <Link to={`/fill/${form.id}`} className="btn btn--primary">
                                    Fill form
                                </Link>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}