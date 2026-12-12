import { http } from './client';
import type { Answers } from '../logic/form-logic';
import type { Submission } from '../types';

export interface SubmissionFilters {
    search?: string;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
}

export interface SubmissionPage {
    items: Submission[];
    total: number;
    page: number;
    pageSize: number;
}
export type MySubmission = Submission & { formTitle: string };

function toQuery(filters: SubmissionFilters): string {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
            params.set(key, String(value));
        }
    });
    const text = params.toString();
    return text ? `?${text}` : '';
}

export const submissionsApi = {
    create: (formId: string, answers: Answers) =>
        http.post<Submission>(`/forms/${formId}/submissions`, { answers }),
    mine: () => http.get<MySubmission[]>('/submissions/mine'),
    listForForm: (formId: string, filters: SubmissionFilters) =>
        http.get<SubmissionPage>(`/forms/${formId}/submissions${toQuery(filters)}`),
    get: (id: string) => http.get<Submission>(`/submissions/${id}`),
};