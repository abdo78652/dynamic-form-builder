import { Navigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { HOME } from '../auth/roles';

export function HomeRedirect() {
    const { user } = useAuth();
    if (!user) return null;
    return <Navigate to={HOME[user.role]} replace />;
}