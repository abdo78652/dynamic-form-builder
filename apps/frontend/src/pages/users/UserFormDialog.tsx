import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { usersApi, type UserInput } from '../../api/users';
import type { PublicUser } from '../../types';

interface Props {
    user: PublicUser | null;
    onClose: () => void;
    onSaved: () => void;
}

type FormValues = Required<Omit<UserInput, 'password'>> & { password: string };

export function UserFormDialog({ user, onClose, onSaved }: Props) {
    const isEdit = user !== null;
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [serverError, setServerError] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        defaultValues: {
            name: user?.name ?? '',
            email: user?.email ?? '',
            itsId: user?.itsId ?? '',
            role: user?.role ?? 'respondent',
            active: user?.active ?? true,
            password: '',
        },
    });

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);

    async function onSubmit(values: FormValues) {
        setServerError('');
        const { password, ...rest } = values;
        const payload: Partial<UserInput> = password ? { ...rest, password } : rest;

        try {
            if (isEdit) {
                await usersApi.update(user.id, payload);
            } else {
                await usersApi.create(payload as UserInput);
            }
            onSaved();
        } catch (err) {
            setServerError(err instanceof Error ? err.message : 'Could not save the user');
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className="dialog"
            aria-labelledby="user-dialog-title"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
        >
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <h2 id="user-dialog-title">{isEdit ? 'Edit user' : 'Add user'}</h2>

                <div className="field">
                    <label htmlFor="u-name">Name</label>
                    <input
                        id="u-name"
                        aria-invalid={Boolean(errors.name)}
                        {...register('name', {
                            required: 'Name is required',
                            minLength: { value: 3, message: 'At least 3 characters' },
                        })}
                    />
                    {errors.name && <span className="field__error">{errors.name.message}</span>}
                </div>

                <div className="field">
                    <label htmlFor="u-email">Email</label>
                    <input
                        id="u-email"
                        type="email"
                        aria-invalid={Boolean(errors.email)}
                        {...register('email', {
                            required: 'Email is required',
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: 'Enter a valid email address',
                            },
                        })}
                    />
                    {errors.email && <span className="field__error">{errors.email.message}</span>}
                </div>

                <div className="field">
                    <label htmlFor="u-its">ITS ID</label>
                    <input
                        id="u-its"
                        inputMode="numeric"
                        maxLength={8}
                        aria-invalid={Boolean(errors.itsId)}
                        {...register('itsId', {
                            required: 'ITS ID is required',
                            pattern: { value: /^\d{8}$/, message: 'ITS ID must be exactly 8 digits' },
                        })}
                    />
                    {errors.itsId && <span className="field__error">{errors.itsId.message}</span>}
                </div>

                <div className="field">
                    <label htmlFor="u-role">Role</label>
                    <select id="u-role" {...register('role', { required: true })}>
                        <option value="admin">Admin</option>
                        <option value="designer">Form Designer</option>
                        <option value="respondent">Respondent</option>
                    </select>
                </div>

                <div className="field">
                    <label htmlFor="u-password">Password</label>
                    <input
                        id="u-password"
                        type="password"
                        placeholder={isEdit ? 'Leave blank to keep the current password' : ''}
                        aria-invalid={Boolean(errors.password)}
                        {...register('password', {
                            required: isEdit ? false : 'Password is required',
                        })}
                    />
                    {errors.password && (
                        <span className="field__error">{errors.password.message}</span>
                    )}
                </div>

                <label className="checkbox">
                    <input type="checkbox" {...register('active')} />
                    Active
                </label>

                {serverError && <p className="error-text" role="alert">{serverError}</p>}

                <div className="dialog__actions">
                    <button type="button" className="btn" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
                        {isSubmitting ? 'Saving…' : 'Save'}
                    </button>
                </div>
            </form>
        </dialog>
    );
}