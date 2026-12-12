import { http } from './client';

export interface DashboardStats {
    totalForms: number;
    publishedForms: number;
    draftForms: number;
    totalResponses: number;
    responsesByDay: { date: string; count: number }[];
    responsesByForm: { title: string; count: number }[];
}

export const dashboardApi = {
    stats: () => http.get<DashboardStats>('/dashboard/stats'),
};