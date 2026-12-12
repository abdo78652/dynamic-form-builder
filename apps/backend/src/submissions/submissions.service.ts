import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DbService } from '../db/db.service';
import { Answers, isFormOpen, validateSubmission } from '../logic/form-logic';
import { Form, Submission } from '../types';
import { PublicUser } from '../users/users.service';

export interface SubmissionQuery {
    search?: string;
    from?: string;
    to?: string;
    page?: string;
    pageSize?: string;
}

@Injectable()
export class SubmissionsService {
    constructor(private readonly db: DbService) { }

    create(formId: string, answers: Answers, user: PublicUser): Submission {
        const form = this.db.getAll('forms').find((f) => f.id === formId);
        if (!form) {
            throw new NotFoundException('Form not found');
        }
        if (!isFormOpen(form, new Date())) {
            throw new BadRequestException('This form is not accepting responses');
        }

        const submissions = this.db.getAll('submissions');

        if (submissions.some((s) => s.formId === formId && s.itsId === user.itsId)) {
            throw new ConflictException('A response from your ITS ID has already been submitted');
        }

        const { errors, cleaned } = validateSubmission(form, answers ?? {});
        const firstError = Object.values(errors)[0];
        if (firstError) {
            throw new BadRequestException(firstError);
        }

        const submission: Submission = {
            id: `sub_${randomUUID().slice(0, 8)}`,
            formId,
            submittedBy: user.id,
            itsId: user.itsId,
            answers: cleaned,
            submittedAt: new Date().toISOString(),
        };

        this.db.saveAll('submissions', [...submissions, submission]);
        return submission;
    }

    findMine(user: PublicUser): Submission[] {
        const forms = this.db.getAll('forms');
        return this.db
            .getAll('submissions')
            .filter((s) => s.submittedBy === user.id)
            .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
            .map((s) => ({
                ...s,
                formTitle: forms.find((f) => f.id === s.formId)?.title ?? 'Deleted form',
            }));
    }

    findForForm(formId: string, query: SubmissionQuery, user: PublicUser) {
        this.getViewableForm(formId, user);

        let results = this.db.getAll('submissions').filter((s) => s.formId === formId);

        const search = query.search?.trim().toLowerCase();
        if (search) {
            results = results.filter(
                (s) => s.itsId.includes(search) || JSON.stringify(s.answers).toLowerCase().includes(search),
            );
        }

        if (query.from) {
            results = results.filter((s) => s.submittedAt.slice(0, 10) >= query.from!);
        }
        if (query.to) {
            results = results.filter((s) => s.submittedAt.slice(0, 10) <= query.to!);
        }

        results.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

        const page = Math.max(1, Number(query.page) || 1);
        const pageSize = Math.max(1, Number(query.pageSize) || 10);
        const start = (page - 1) * pageSize;

        return {
            items: results.slice(start, start + pageSize),
            total: results.length,
            page,
            pageSize,
        };
    }

    findOne(id: string, user: PublicUser): Submission {
        const submission = this.db.getAll('submissions').find((s) => s.id === id);
        if (!submission) {
            throw new NotFoundException('Submission not found');
        }
        this.getViewableForm(submission.formId, user);
        return submission;
    }

    getStats(user: PublicUser) {
        const forms = this.db
            .getAll('forms')
            .filter((f) => user.role === 'admin' || f.createdBy === user.id);
        const formIds = new Set(forms.map((f) => f.id));
        const submissions = this.db.getAll('submissions').filter((s) => formIds.has(s.formId));

        const DAY_COUNT = 29;
        const responsesByDay: { date: string; count: number }[] = [];
        for (let i = DAY_COUNT; i >= 0; i--) {
            const day = new Date();
            day.setDate(day.getDate() - i);
            responsesByDay.push({ date: day.toISOString().slice(0, 10), count: 0 });
        }
        for (const submission of submissions) {
            const day = responsesByDay.find((d) => d.date === submission.submittedAt.slice(0, 10));
            if (day) day.count++;
        }

        const responsesByForm = forms
            .filter((f) => f.status !== 'draft')
            .map((f) => ({
                title: f.title,
                count: submissions.filter((s) => s.formId === f.id).length,
            }));

        return {
            totalForms: forms.length,
            publishedForms: forms.filter((f) => f.status === 'published').length,
            draftForms: forms.filter((f) => f.status === 'draft').length,
            totalResponses: submissions.length,
            responsesByDay,
            responsesByForm,
        };
    }

    private getViewableForm(formId: string, user: PublicUser): Form {
        const form = this.db.getAll('forms').find((f) => f.id === formId);
        if (!form) {
            throw new NotFoundException('Form not found');
        }
        if (user.role !== 'admin' && form.createdBy !== user.id) {
            throw new ForbiddenException('You can only view responses to your own forms');
        }
        return form;
    }
}