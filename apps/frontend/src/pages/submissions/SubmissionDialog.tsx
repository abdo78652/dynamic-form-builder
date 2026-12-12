import { useEffect, useRef } from 'react';
import { formatAnswer } from '../../submissions/format';
import type { Form, Submission } from '../../types';

interface Props {
    form: Form;
    submission: Submission;
    onClose: () => void;
}

export function SubmissionDialog({ form, submission, onClose }: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className="dialog"
            aria-labelledby="submission-title"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
        >
            <h2 id="submission-title">Response from {submission.itsId}</h2>
            <p className="muted">Submitted {new Date(submission.submittedAt).toLocaleString()}</p>

            <dl className="answers">
                {form.fields.map((field) => (
                    <div key={field.id} className="answers__item">
                        <dt>{field.label}</dt>
                        <dd>{formatAnswer(field, submission.answers[field.id]) || <span className="muted">No answer</span>}</dd>
                    </div>
                ))}
            </dl>

            <div className="dialog__actions">
                <button className="btn btn--primary" onClick={onClose}>Close</button>
            </div>
        </dialog>
    );
}