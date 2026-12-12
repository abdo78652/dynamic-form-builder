const SESSION_KEY = 'its-form-builder-session';

export const session = {
    get: () => sessionStorage.getItem(SESSION_KEY),
    set: (id: string) => sessionStorage.setItem(SESSION_KEY, id),
    clear: () => sessionStorage.removeItem(SESSION_KEY),
};

export interface ApiError extends Error {
    status: number;
}

export function createApiError(status: number, message: string): ApiError {
    const error = new Error(message) as ApiError;
    error.status = status;
    return error;
}

export function isApiError(error: unknown): error is ApiError {
    return error instanceof Error && 'status' in error;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const userId = session.get();
    if (userId) {
        headers['x-user-id'] = userId;
    }

    const res = await fetch(`/api${path}`, { ...options, headers });

    if (res.status === 401 && path !== '/auth/login') {
        session.clear();
        window.location.assign('/login');
    }

    if (!res.ok) {
        const body = await res.json().catch(() => null);
        const message = body?.message ?? `Request failed (${res.status})`;
        throw createApiError(res.status, Array.isArray(message) ? message.join(', ') : message);
    }

    if (res.status === 204) {
        return undefined as T;
    }
    return res.json() as Promise<T>;
}

export const http = {
    get: <T>(path: string) => request<T>(path),
    post: <T>(path: string, body?: unknown) =>
        request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
    put: <T>(path: string, body?: unknown) =>
        request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (path: string) => request<void>(path, { method: 'DELETE' }),
};