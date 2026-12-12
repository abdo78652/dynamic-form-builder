import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { HOME } from '../auth/roles';
import { ThemeToggle } from '../theme/ThemeToggle';

const DEMO_ACCOUNTS = [
    { label: 'Admin', email: 'admin@its52.com', password: 'ua@1234' },
    { label: 'Designer', email: 'd1@its52.com', password: 'ud1@1234' },
    { label: 'Respondent', email: 'r1@its52.com', password: 'u_res@1234' },
];

interface LoginErrors {
    email?: string;
    password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(email: string, password: string): LoginErrors {
    const errors: LoginErrors = {};

    if (!email.trim()) {
        errors.email = 'Email is required';
    } else if (!EMAIL_PATTERN.test(email.trim())) {
        errors.email = 'Enter a valid email address';
    }

    if (!password) {
        errors.password = 'Password is required';
    }

    return errors;
}

export function LoginPage() {
    const { user, login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    if (user) return <Navigate to={HOME[user.role]} replace />;

    function fillDemo(demoEmail: string, demoPassword: string) {
        setEmail(demoEmail);
        setPassword(demoPassword);
        setError('');
        setFieldErrors({});
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const errors = validate(email, password);
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) {
            return;
        }
        setError('');
        setSubmitting(true);
        try {
            await login(email, password);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login failed');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="login">
            <aside className="login__brand" aria-hidden="true">
                <span className="login__logo">Form Builder</span>
            </aside>
            <main className="login__panel">
                <ThemeToggle className="btn btn--small login__theme" />
                <form className="login__card" onSubmit={handleSubmit} noValidate>
                    <h1>Sign in to continue</h1>
                    <p className="muted">Use your account to access the form builder</p>

                    <div className="field">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            aria-invalid={Boolean(fieldErrors.email)}
                            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                            required
                        />
                        {fieldErrors.email && (
                            <p id="email-error" className="field__error">{fieldErrors.email}</p>
                        )}
                    </div>

                    <div className="field">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                        {fieldErrors.password && (
                            <p id="password-error" className="field__error">{fieldErrors.password}</p>
                        )}
                    </div>

                    {error && <p className="error-text" role="alert">{error}</p>}

                    <button className="btn btn--primary btn--block" type="submit" disabled={submitting}>
                        {submitting ? 'Signing in…' : 'Sign in'}
                    </button>
                    <div className="login__demo">
                        <p className="muted">Demo accounts:</p>
                        {DEMO_ACCOUNTS.map((account) => (
                            <button
                                key={account.label}
                                type="button"
                                className="btn btn--small"
                                onClick={() => fillDemo(account.email, account.password)}
                            >
                                {account.label}
                            </button>
                        ))}
                    </div>
                </form>
            </main>

        </div>
    );
}