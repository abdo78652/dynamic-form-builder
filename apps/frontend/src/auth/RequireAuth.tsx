import { Navigate, Outlet } from 'react-router';
import { useAuth } from './AuthContext';
import type { Role } from '../types';

export function RequireAuth({ roles }: { roles?: Role[] }) {
    const { user, loading } = useAuth();
    if (loading) return <p className="page-message">Loading…</p>;
    if (!user) return <Navigate to="/login" replace />;
    if (roles && !roles.includes(user.role)) {
        return <p className="page-message">You are not authorised to view this page.</p>;
    }
    return <Outlet />;
}