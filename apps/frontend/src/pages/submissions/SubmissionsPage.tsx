import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { formsApi } from '../../api/forms';
import { submissionsApi, type SubmissionPage } from '../../api/submissions';
import { useAuth } from '../../auth/AuthContext';
import { canManageForm } from '../../auth/permissions';
import { buildRows, downloadCsv, downloadExcel } from '../../submissions/exportFile';
import { formatAnswer } from '../../submissions/format';
import type { Form, Submission } from '../../types';
import { SubmissionDialog } from './SubmissionDialog';
import { Eye } from 'lucide-react';

const PAGE_SIZE = 10;

export function SubmissionsPage() {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const formId = searchParams.get('form') ?? '';

    const [forms, setForms] = useState<Form[]>([]);
    const [search, setSearch] = useState('');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [page, setPage] = useState(1);
    const [result, setResult] = useState<SubmissionPage | null>(null);
    const [viewing, setViewing] = useState<Submission | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        formsApi
            .list()
            .then((all) => setForms(all.filter((f) => f.status !== 'draft' && canManageForm(user, f))))
            .catch((err) => setError(err instanceof Error ? err.message : 'Could not load forms'));
    }, [user]);

    useEffect(() => {
        if (!formId) return;
        const timer = setTimeout(() => {
            submissionsApi
                .listForForm(formId, { search, from, to, page, pageSize: PAGE_SIZE })
                .then(setResult)
                .catch((err) => setError(err instanceof Error ? err.message : 'Could not load responses'));
        }, 300);
        return () => clearTimeout(timer);
    }, [formId, search, from, to, page]);

    const form = forms.find((f) => f.id === formId);
    const previewFields = form ? form.fields.filter((f) => f.type !== 'group').slice(0, 3) : [];

    function chooseForm(id: string) {
        setSearchParams(id ? { form: id } : {});
        setPage(1);
        setResult(null);
    }

    async function exportAs(type: 'csv' | 'excel') {
        if (!form) return;
        try {
            const all = await submissionsApi.listForForm(form.id, { search, from, to, page: 1, pageSize: 10000 });
            const rows = buildRows(form, all.items);
            const fileName = `${form.title} responses`;
            if (type === 'csv') {
                downloadCsv(rows, `${fileName}.csv`);
            } else {
                await downloadExcel(rows, `${fileName}.xlsx`);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Export failed');
        }
    }

    const firstRow = result ? (result.page - 1) * result.pageSize + 1 : 0;
    const lastRow = result ? Math.min(result.page * result.pageSize, result.total) : 0;
    const hasNext = result ? result.page * result.pageSize < result.total : false;

    return (
        <section>
            <div className="page-header">
                <h1>Responses</h1>
                <p>Review and export responses to your forms.</p>
            </div>

            {error && <p className="error-text" role="alert">{error}</p>}

            <div className="card">
                <div className="toolbar">
                    <div className="field">
                        <label htmlFor="s-form">Form</label>
                        <select id="s-form" value={formId} onChange={(e) => chooseForm(e.target.value)}>
                            <option value="">Choose a form…</option>
                            {forms.map((f) => (
                                <option key={f.id} value={f.id}>{f.title}</option>
                            ))}
                        </select>
                    </div>

                    {form && (
                        <>
                            <div className="field toolbar__search">
                                <label htmlFor="s-search">Search</label>
                                <input
                                    id="s-search"
                                    type="search"
                                    placeholder="ITS ID or any answer"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                />
                            </div>
                            <div className="field">
                                <label htmlFor="s-from">From</label>
                                <input id="s-from" type="date" value={from}
                                    onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
                            </div>
                            <div className="field">
                                <label htmlFor="s-to">To</label>
                                <input id="s-to" type="date" value={to}
                                    onChange={(e) => { setTo(e.target.value); setPage(1); }} />
                            </div>
                        </>
                    )}
                </div>

                {!form ? (
                    <p className="notice">Choose a form to see its responses.</p>
                ) : !result ? (
                    <p className="muted">Loading…</p>
                ) : (
                    <>
                        <div className="toolbar toolbar--between">
                            <p className="muted">
                                {result.total === 0 ? 'No responses found.' : `Showing ${firstRow}–${lastRow} of ${result.total}`}
                            </p>
                            <div className="toolbar__buttons">
                                <button className="btn btn--small" disabled={result.total === 0} onClick={() => exportAs('csv')}>
                                    Export CSV
                                </button>
                                <button className="btn btn--small" disabled={result.total === 0} onClick={() => exportAs('excel')}>
                                    Export Excel
                                </button>
                            </div>
                        </div>

                        {result.total > 0 && (
                            <div className="table-wrap">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th scope="col">Submitted</th>
                                            <th scope="col">ITS ID</th>
                                            {previewFields.map((field) => (
                                                <th key={field.id} scope="col">{field.label}</th>
                                            ))}
                                            <th scope="col"><span className="visually-hidden">Actions</span></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.items.map((submission) => (
                                            <tr key={submission.id}>
                                                <td>{new Date(submission.submittedAt).toLocaleString()}</td>
                                                <td>{submission.itsId}</td>
                                                {previewFields.map((field) => (
                                                    <td key={field.id}>{formatAnswer(field, submission.answers[field.id])}</td>
                                                ))}
                                                <td>
                                                    <div className="table__actions">
                                                        <button
                                                            className="icon-btn"
                                                            aria-label={`View response from ${submission.itsId}`}
                                                            title="View"
                                                            onClick={() => setViewing(submission)}
                                                        >
                                                            <Eye size={18} aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {result.total > PAGE_SIZE && (
                            <div className="pagination">
                                <button className="btn btn--small" disabled={page === 1} onClick={() => setPage(page - 1)}>
                                    Previous
                                </button>
                                <span className="muted">Page {result.page}</span>
                                <button className="btn btn--small" disabled={!hasNext} onClick={() => setPage(page + 1)}>
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {viewing && form && (
                <SubmissionDialog form={form} submission={viewing} onClose={() => setViewing(null)} />
            )}
        </section>
    );
}