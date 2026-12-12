import { http } from './client';
import type { Field, Form } from '../types';

export interface FormInput {
    title: string;
    description: string;
    fields: Field[];
    openAt?: string;
    closeAt?: string;
}

export const formsApi = {
    list: () => http.get<Form[]>('/forms'),
    available: () => http.get<Form[]>('/forms/available'),
    get: (id: string) => http.get<Form>(`/forms/${id}`),
    create: () => http.post<Form>('/forms'),
    update: (id: string, input: FormInput) => http.put<Form>(`/forms/${id}`, input),
    publish: (id: string) => http.post<Form>(`/forms/${id}/publish`),
    close: (id: string) => http.post<Form>(`/forms/${id}/close`),
    duplicate: (id: string) => http.post<Form>(`/forms/${id}/duplicate`),
    remove: (id: string) => http.delete(`/forms/${id}`),
};