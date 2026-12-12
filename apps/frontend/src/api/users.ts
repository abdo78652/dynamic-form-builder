import { http } from './client';
import type { PublicUser, Role } from '../types';

export interface UserInput {
    name: string;
    email: string;
    password?: string;
    role: Role;
    itsId: string;
    active: boolean;
}

export const usersApi = {
    list: (search = '') =>
        http.get<PublicUser[]>(
            search ? `/users?search=${encodeURIComponent(search)}` : '/users',
        ),
    create: (input: UserInput) => http.post<PublicUser>('/users', input),
    update: (id: string, input: Partial<UserInput>) =>
        http.put<PublicUser>(`/users/${id}`, input),
    remove: (id: string) => http.delete(`/users/${id}`),
};