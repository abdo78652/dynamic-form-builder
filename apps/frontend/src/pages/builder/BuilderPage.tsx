import { useEffect, useReducer, useState } from 'react';
import { useParams, Link } from 'react-router';
import { formsApi } from '../../api/forms';
import { useAuth } from '../../auth/AuthContext';
import { canManageForm } from '../../auth/permissions';
import { cleanFields, emptyHistory, historyReducer } from '../../builder/builderReducer';
import { FieldProperties } from '../../builder/FieldProperties';
import { buildDefaults } from '../../renderer/defaults';
import { FormRenderer } from '../../renderer/FormRenderer';
import { PALETTE, CHOICE_TYPES, copyField, fieldTypeLabel, newField } from '../../builder/fieldFactory';
import { inputToIso, isoToInput } from '../../builder/dates';
import type { Field, FieldType, Form } from '../../types';
import { ArrowLeft, ArrowDown, ArrowUp, Copy, Trash2, X } from 'lucide-react';

export function BuilderPage() {
    const { formId = '' } = useParams();
    const { user } = useAuth();

    const [form, setForm] = useState<Form | null>(null);
    const [history, dispatch] = useReducer(historyReducer, emptyHistory);
    const state = history.present;
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [preview, setPreview] = useState(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        formsApi
            .get(formId)
            .then((data) => {
                setForm(data);
                dispatch({ type: 'load', form: data });
            })
            .catch((err) => setError(err instanceof Error ? err.message : 'Could not load the form'));
    }, [formId]);

    if (!form) {
        return error ? <p className="notice">{error}</p> : <p className="muted">Loading…</p>;
    }

    const readOnly = form.status !== 'draft' || !canManageForm(user, form);
    const selectedField = state.fields.find((field) => field.id === selectedId);
    const selectedIndex = state.fields.findIndex((field) => field.id === selectedId);
    const ruleFields = state.fields.slice(0, selectedIndex).filter((field) => field.type !== 'group');
    const previewForm: Form = { ...form, ...state };

    async function run(action: () => Promise<void>, successMessage: string) {
        setBusy(true);
        setError('');
        setMessage('');
        try {
            await action();
            setMessage(successMessage);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setBusy(false);
        }
    }

    async function save() {
        const saved = await formsApi.update(formId, {
            title: state.title,
            description: state.description,
            openAt: state.openAt,
            closeAt: state.closeAt,
            fields: cleanFields(state.fields),
        });
        setForm(saved);
        dispatch({ type: 'load', form: saved });
    }

    async function saveAndPublish() {
        await save();
        const published = await formsApi.publish(formId);
        setForm(published);
    }

    function addField(type: FieldType) {
        const field = newField(type);
        dispatch({ type: 'addField', field });
        setSelectedId(field.id);
    }

    function duplicateField(field: Field) {
        const copy = copyField(field);
        dispatch({ type: 'addField', field: copy, afterId: field.id });
        setSelectedId(copy.id);
    }

    return (
        <section>
            <div className="page-header page-header--with-action">
                <div>
                    <div className="builder__title">
                        <Link
                            to="/forms"
                            className="icon-btn"
                            aria-label="Back to forms"
                            title="Back to forms"
                            onClick={(event) => {
                                if (state.dirty && !window.confirm('You have unsaved changes. Leave without saving?')) {
                                    event.preventDefault();
                                }
                            }}
                        >
                            <ArrowLeft size={20} aria-hidden="true" />
                        </Link>
                        <h1>{state.title || 'Untitled form'}</h1>
                    </div>
                    <p>
                        <span className="badge">{form.status}</span>
                        {state.dirty && <span className="muted"> · Unsaved changes</span>}
                    </p>
                </div>

                <div className="builder__actions">
                    {!readOnly && (
                        <>
                            <button className="btn" disabled={history.past.length === 0} onClick={() => dispatch({ type: 'undo' })}>
                                Undo
                            </button>
                            <button className="btn" disabled={history.future.length === 0} onClick={() => dispatch({ type: 'redo' })}>
                                Redo
                            </button>
                        </>
                    )}
                    <button className="btn" onClick={() => setPreview(!preview)}>
                        {preview ? 'Back to editing' : 'Preview'}
                    </button>
                    {!readOnly && (
                        <>
                            <button className="btn" disabled={busy || !state.dirty} onClick={() => run(save, 'Draft saved.')}>
                                Save draft
                            </button>
                            <button
                                className="btn btn--primary"
                                disabled={busy}
                                onClick={() => run(saveAndPublish, 'Published! The form is now open for responses.')}
                            >
                                Publish
                            </button>
                        </>
                    )}
                </div>
            </div>

            {readOnly && (
                <p className="notice">This form can't be edited. Duplicate it from the Forms list to make changes.</p>
            )}
            {error && <p className="error-text" role="alert">{error}</p>}
            {message && <p className="notice" role="status">{message}</p>}

            {preview ? (
                <div className="card renderer-card">
                    <h2>{state.title}</h2>
                    {state.description && <p className="muted">{state.description}</p>}
                    <FormRenderer
                        key={JSON.stringify(state.fields)}
                        form={previewForm}
                        defaultValues={buildDefaults(previewForm)}
                        submitLabel="Submit (disabled in preview)"
                    />
                </div>
            ) : (
                <div className="builder">
                    <aside className="card builder__palette">
                        <h2>Add a field</h2>
                        {PALETTE.map((group) => (
                            <div key={group.title} className="palette-group">
                                <h3 className="palette-group__title">{group.title}</h3>
                                {group.types.map((type) => (
                                    <button
                                        key={type}
                                        className="palette-group__item"
                                        disabled={readOnly}
                                        onClick={() => addField(type)}
                                    >
                                        {fieldTypeLabel(type)}
                                    </button>
                                ))}
                            </div>
                        ))}
                    </aside>

                    <div className="builder__canvas">
                        {state.fields.length === 0 && (
                            <p className="notice">No fields yet. Choose one from the left to get started.</p>
                        )}

                        {state.fields.map((field, index) => (
                            <div
                                key={field.id}
                                className={field.id === selectedId ? 'field-card is-selected' : 'field-card'}
                            >
                                <div className="field-card__header">
                                    <div className="field-card__badges">
                                        <span className="chip">{fieldTypeLabel(field.type)}</span>
                                        {field.validation?.required && <span className="chip chip--outline">Required</span>}
                                        {(field.showWhen || field.requiredWhen) && (
                                            <span className="chip chip--success">Conditional</span>
                                        )}
                                    </div>

                                    {!readOnly && (
                                        <div className="field-card__tools">
                                            <button
                                                className="icon-btn"
                                                aria-label="Move field up"
                                                title="Move up"
                                                disabled={index === 0}
                                                onClick={() => dispatch({ type: 'moveField', id: field.id, direction: -1 })}
                                            >
                                                <ArrowUp size={18} aria-hidden="true" />
                                            </button>

                                            <button
                                                className="icon-btn"
                                                aria-label="Move field down"
                                                title="Move down"
                                                disabled={index === state.fields.length - 1}
                                                onClick={() => dispatch({ type: 'moveField', id: field.id, direction: 1 })}
                                            >
                                                <ArrowDown size={18} aria-hidden="true" />
                                            </button>

                                            <button
                                                className="icon-btn"
                                                aria-label="Duplicate field"
                                                title="Duplicate"
                                                onClick={() => duplicateField(field)}
                                            >
                                                <Copy size={18} aria-hidden="true" />
                                            </button>

                                            <button
                                                className="icon-btn icon-btn--danger"
                                                aria-label="Delete field"
                                                title="Delete"
                                                onClick={() => {
                                                    dispatch({ type: 'removeField', id: field.id });
                                                    if (selectedId === field.id) setSelectedId(null);
                                                }}
                                            >
                                                <Trash2 size={18} aria-hidden="true" />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <button className="field-card__body" onClick={() => setSelectedId(field.id)}>
                                    <span className="field-card__label">
                                        {field.label || 'Untitled field'}
                                        {field.validation?.required && <span className="required-mark"> *</span>}
                                    </span>
                                    <FieldPreview field={field} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <aside className="card builder__panel">
                        {selectedField ? (
                            <>
                                <div className="builder__panel-header">
                                    <h2>{fieldTypeLabel(selectedField.type)} properties</h2>
                                    <button className="icon-btn" aria-label="Close field properties" onClick={() => setSelectedId(null)}>
                                        <X size={18} aria-hidden="true" />
                                    </button>
                                </div>
                                <fieldset disabled={readOnly} className="plain-fieldset">
                                    <FieldProperties
                                        field={selectedField}
                                        ruleFields={ruleFields}
                                        onChange={(changes) => dispatch({ type: 'updateField', id: selectedField.id, changes })}
                                    />
                                </fieldset>
                            </>
                        ) : (
                            <>
                                <h2>Form settings</h2>
                                <fieldset disabled={readOnly} className="plain-fieldset">
                                    <div className="field">
                                        <label htmlFor="b-title">Title <span className="required-mark">*</span></label>
                                        <input
                                            id="b-title"
                                            value={state.title}
                                            onChange={(e) => dispatch({ type: 'setSettings', changes: { title: e.target.value } })}
                                        />
                                    </div>
                                    <div className="field">
                                        <label htmlFor="b-description">Description</label>
                                        <textarea
                                            id="b-description"
                                            rows={3}
                                            value={state.description}
                                            onChange={(e) => dispatch({ type: 'setSettings', changes: { description: e.target.value } })}
                                        />
                                    </div>
                                    <div className="field">
                                        <label htmlFor="b-open">Opens at</label>
                                        <input
                                            id="b-open"
                                            type="datetime-local"
                                            value={isoToInput(state.openAt)}
                                            onChange={(e) => dispatch({ type: 'setSettings', changes: { openAt: inputToIso(e.target.value) } })}
                                        />
                                        <span className="field__hint">Optional. Responses are rejected before this time.</span>
                                    </div>
                                    <div className="field">
                                        <label htmlFor="b-close">Closes at</label>
                                        <input
                                            id="b-close"
                                            type="datetime-local"
                                            value={isoToInput(state.closeAt)}
                                            onChange={(e) => dispatch({ type: 'setSettings', changes: { closeAt: inputToIso(e.target.value) } })}
                                        />
                                        <span className="field__hint">Optional. Responses are rejected after this time.</span>
                                    </div>
                                </fieldset>
                            </>
                        )}
                    </aside>
                </div>
            )}
        </section>
    );
}
function FieldPreview({ field }: { field: Field }) {
    if (CHOICE_TYPES.includes(field.type)) {
        return <span className="field-card__options">{(field.options ?? []).join(' · ')}</span>;
    }
    if (field.type === 'rating') {
        return <span className="field-card__options">1 – {field.maxRating ?? 5}</span>;
    }
    if (field.type === 'group') {
        const names = (field.children ?? []).map((child) => child.label).join(', ');
        return <span className="field-card__options">Each entry: {names}</span>;
    }
    return <span className="field-card__input">{field.placeholder}</span>;
}