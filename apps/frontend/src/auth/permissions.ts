import type { Form, PublicUser } from '../types';

export function canManageForm(user: PublicUser | null, form: Form): boolean {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user.role === 'designer' && form.createdBy === user.id;
}