import type { Role } from '../types';

export const HOME: Record<Role, string> = {
    admin: '/dashboard',
    designer: '/forms',
    respondent: '/available',
};

export const MENU: { label: string; path: string; roles: Role[] }[] = [
    { label: 'Dashboard', path: '/dashboard', roles: ['admin', 'designer'] },
    { label: 'Forms', path: '/forms', roles: ['admin', 'designer'] },
    { label: 'Responses', path: '/submissions', roles: ['admin', 'designer'] },
    { label: 'Users', path: '/users', roles: ['admin'] },
    { label: 'Available forms', path: '/available', roles: ['admin', 'designer', 'respondent'] },
    { label: 'My submissions', path: '/my-submissions', roles: ['admin', 'designer', 'respondent'] },
];