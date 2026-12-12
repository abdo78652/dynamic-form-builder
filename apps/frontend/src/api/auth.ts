import { http } from './client';
import type { PublicUser } from '../types';

export const authApi = {
    login: (email: string, password: string) =>
        http.post<PublicUser>('/auth/login', { email, password }),
    me: () => http.get<PublicUser>('/auth/me'),
};