import type { Form, Submission } from '../types';
import { formatAnswer } from './format';

export function buildRows(form: Form, submissions: Submission[]): string[][] {
    const header = ['Submission ID', 'Submitted at', 'ITS ID', ...form.fields.map((f) => f.label)];
    const rows = submissions.map((s) => [
        s.id,
        new Date(s.submittedAt).toLocaleString(),
        s.itsId,
        ...form.fields.map((field) => formatAnswer(field, s.answers[field.id])),
    ]);
    return [header, ...rows];
}

function downloadBlob(blob: Blob, fileName: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
}

export function downloadCsv(rows: string[][], fileName: string) {
    const escape = (cell: string) => `"${cell.replace(/"/g, '""')}"`;
    const csv = rows.map((row) => row.map(escape).join(',')).join('\r\n');
    downloadBlob(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }), fileName);
}

export async function downloadExcel(rows: string[][], fileName: string) {
    const { Workbook } = await import('exceljs');

    const workbook = new Workbook();
    const sheet = workbook.addWorksheet('Submissions');
    sheet.addRows(rows);
    sheet.getRow(1).font = { bold: true };
    sheet.columns.forEach((column) => {
        column.width = 24;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(
        new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }),
        fileName,
    );
}