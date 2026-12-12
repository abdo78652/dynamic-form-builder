import { useEffect, useState } from 'react';
import { submissionsApi, type MySubmission } from '../api/submissions';

export function MySubmissionsPage() {
    const [submissions, setSubmissions] = useState<MySubmission[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        submissionsApi
            .mine()
            .then(setSubmissions)
            .catch((err) => setError(err instanceof Error ? err.message : 'Could not load your submissions'))
            .finally(() => setLoading(false));
    }, []);

    return (
        <section>
            <div className="page-header">
                <h1>My submissions</h1>
                <p>Forms you have already filled in.</p>
            </div>

            {error && <p className="error-text" role="alert">{error}</p>}

            <div className="card">
                {loading ? (
                    <p className="muted">Loading…</p>
                ) : submissions.length === 0 ? (
                    <p className="notice">You haven't submitted any forms yet.</p>
                ) : (
                    <div className="table-wrap">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th scope="col">Form</th>
                                    <th scope="col">Submitted on</th>
                                    <th scope="col">ITS ID</th>
                                </tr>
                            </thead>
                            <tbody>
                                {submissions.map((s) => (
                                    <tr key={s.id}>
                                        <td>{s.formTitle}</td>
                                        <td>{new Date(s.submittedAt).toLocaleString()}</td>
                                        <td>{s.itsId}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}