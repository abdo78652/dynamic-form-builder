import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { formsApi } from '../../api/forms';
import { useAuth } from '../../auth/AuthContext';
import { canManageForm } from '../../auth/permissions';
import type { Form } from '../../types';
import { Copy, Eye, Inbox, Lock, Pencil, RotateCcw, Send, Trash2 } from 'lucide-react';


export function FormsListPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [forms, setForms] = useState<Form[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    function loadForms() {
        formsApi
            .list()
            .then(setForms)
            .catch((err) => setError(err instanceof Error ? err.message : 'Could not load forms'))
            .finally(() => setLoading(false));
    }

    useEffect(loadForms, []);

    async function run(action: () => Promise<unknown>) {
        setError('');
        try {
            await action();
            loadForms();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        }
    }

    async function createForm() {
        try {
            const form = await formsApi.create();
            navigate(`/forms/${form.id}/edit`);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not create the form');
        }
    }

    function deleteForm(form: Form) {
        if (window.confirm(`Delete "${form.title}"?`)) {
            run(() => formsApi.remove(form.id));
        }
    }

    return (
        <section>
            <div className="page-header page-header--with-action">
                <div>
                    <h1>Forms</h1>
                    <p>Design, publish and manage your forms.</p>
                </div>
                <button className="btn btn--primary" onClick={createForm}>New form</button>
            </div>

            {error && <p className="error-text" role="alert">{error}</p>}

            <div className="card">
                {loading ? (
                    <p className="muted">Loading…</p>
                ) : (
                    <div className="table-wrap">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th scope="col">Title</th>
                                    <th scope="col">Status</th>
                                    <th scope="col">Fields</th>
                                    <th scope="col">Last updated</th>
                                    <th scope="col"><span className="visually-hidden">Actions</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {forms.map((form) => {
                                    const canManage = canManageForm(user, form);
                                    const isDraft = form.status === 'draft';
                                    const isPublished = form.status === 'published';

                                    return (
                                        <tr key={form.id}>
                                            <td>{form.title}</td>
                                            <td>
                                                <span className={isPublished ? 'badge badge--success' : 'badge'}>{form.status}</span>
                                            </td>
                                            <td>{form.fields.length}</td>
                                            <td>{new Date(form.updatedAt).toLocaleDateString()}</td>
                                            <td>
                                                <div className="table__actions">
                                                    <Link
                                                        to={`/forms/${form.id}/edit`}
                                                        className="icon-btn"
                                                        aria-label={canManage && isDraft ? 'Edit form' : 'View form'}
                                                        title={canManage && isDraft ? 'Edit' : 'View'}
                                                    >
                                                        {canManage && isDraft ? <Pencil size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                                                    </Link>

                                                    {canManage && !isPublished && (
                                                        <button
                                                            className="icon-btn"
                                                            aria-label={isDraft ? 'Publish form' : 'Reopen form'}
                                                            title={isDraft ? 'Publish' : 'Reopen'}
                                                            onClick={() => run(() => formsApi.publish(form.id))}
                                                        >
                                                            {isDraft ? <Send size={18} aria-hidden="true" /> : <RotateCcw size={18} aria-hidden="true" />}
                                                        </button>
                                                    )}

                                                    {canManage && isPublished && (
                                                        <button
                                                            className="icon-btn"
                                                            aria-label="Close form"
                                                            title="Close"
                                                            onClick={() => run(() => formsApi.close(form.id))}
                                                        >
                                                            <Lock size={18} aria-hidden="true" />
                                                        </button>
                                                    )}

                                                    <button
                                                        className="icon-btn"
                                                        aria-label="Duplicate form"
                                                        title="Duplicate"
                                                        onClick={() => run(() => formsApi.duplicate(form.id))}
                                                    >
                                                        <Copy size={18} aria-hidden="true" />
                                                    </button>

                                                    {canManage && !isDraft && (
                                                        <Link
                                                            to={`/submissions?form=${form.id}`}
                                                            className="icon-btn"
                                                            aria-label="View responses"
                                                            title="Responses"
                                                        >
                                                            <Inbox size={18} aria-hidden="true" />
                                                        </Link>
                                                    )}

                                                    {canManage && isDraft && (
                                                        <button
                                                            className="icon-btn icon-btn--danger"
                                                            aria-label="Delete form"
                                                            title="Delete"
                                                            onClick={() => deleteForm(form)}
                                                        >
                                                            <Trash2 size={18} aria-hidden="true" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}