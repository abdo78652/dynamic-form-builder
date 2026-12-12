export function isoToInput(iso?: string): string {
    if (!iso) return '';
    const date = new Date(iso);
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
}

export function inputToIso(value: string): string | undefined {
    return value ? new Date(value).toISOString() : undefined;
}