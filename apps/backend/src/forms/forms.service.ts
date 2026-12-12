import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { isFormOpen } from '../logic/form-logic';
import { Field, FieldType, Form } from '../types';
import { PublicUser } from '../users/users.service';
import { randomUUID } from 'crypto';

export interface FormInput {
    title?: string;
    description?: string;
    fields?: Field[];
    openAt?: string;
    closeAt?: string;
}

const CHOICE_TYPES: FieldType[] = ['dropdown', 'radio', 'checkbox', 'multiselect'];

@Injectable()
export class FormsService {
    constructor(private readonly db: DbService) { }

    getAllForms(): Form[] {
        const forms = this.db.getAll('forms');
        return forms.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }

    getAllOpenForms(): Form[] {
        const now = new Date();
        return this.db.getAll('forms').filter((form) => isFormOpen(form, now));
    }

    getSelectedForm(id: string, user: PublicUser): Form {
        const form = this.db.getAll('forms').find((f) => f.id === id);
        if (!form || (user.role === 'respondent' && form.status !== 'published')) {
            throw new NotFoundException('Form not found');
        }
        return form;
    }

    create(user: PublicUser): Form {
        const now = new Date().toISOString();
        const form: Form = {
            id: `form_${randomUUID().slice(0, 8)}`,
            title: 'Untitled form',
            status: 'draft',
            fields: [],
            createdBy: user.id,
            createdAt: now,
            updatedAt: now,
        };
        this.addForm(form);
        return form;
    }

    update(id: string, input: FormInput, user: PublicUser): Form {
        const form = this.getOwnForm(id, user);
        if (form.status !== 'draft') {
            throw new BadRequestException('Only draft forms can be edited. Duplicate it to make changes.');
        }

        const updated: Form = {
            ...form,
            title: input.title ?? form.title,
            description: input.description ?? form.description,
            fields: input.fields ?? form.fields,
            updatedAt: new Date().toISOString(),
            openAt: input.openAt || undefined,
            closeAt: input.closeAt || undefined,
        };
        this.checkForm(updated, false);
        this.replaceForm(updated);
        return updated;
    }

    publish(id: string, user: PublicUser): Form {
        const form = this.getOwnForm(id, user);
        this.checkForm(form, true);

        const now = new Date().toISOString();
        const published: Form = {
            ...form,
            status: 'published',
            publishedAt: form.publishedAt ?? now,
            updatedAt: now,
        };
        this.replaceForm(published);
        return published;
    }

    close(id: string, user: PublicUser): Form {
        const form = this.getOwnForm(id, user);
        const closed: Form = { ...form, status: 'closed', updatedAt: new Date().toISOString() };
        this.replaceForm(closed);
        return closed;
    }

    duplicate(id: string, user: PublicUser): Form {
        const original = this.getSelectedForm(id, user);
        const now = new Date().toISOString();
        const copy: Form = {
            ...original,
            id: `form_${randomUUID().slice(0, 8)}`,
            title: `${original.title} (copy)`,
            status: 'draft',
            createdBy: user.id,
            createdAt: now,
            updatedAt: now,
            publishedAt: undefined,
        };
        this.addForm(copy);
        return copy;
    }

    remove(id: string, user: PublicUser): void {
        const form = this.getOwnForm(id, user);
        if (form.status !== 'draft') {
            throw new BadRequestException('Only draft forms can be deleted. Close it instead.');
        }
        const forms = this.db.getAll('forms').filter((f) => f.id !== id);
        this.db.saveAll('forms', forms);
    }

    private getOwnForm(id: string, user: PublicUser): Form {
        const form = this.db.getAll('forms').find((f) => f.id === id);
        if (!form) {
            throw new NotFoundException('Form not found');
        }
        if (user.role !== 'admin' && form.createdBy !== user.id) {
            throw new ForbiddenException('You can only change forms you created');
        }
        return form;
    }
    private checkForm(form: Form, publishing: boolean): void {
        if (!form.title.trim()) {
            throw new BadRequestException('Form title is required');
        }
        if (publishing && form.fields.length === 0) {
            throw new BadRequestException('Add at least one field before publishing');
        }
        for (const field of form.fields) {
            if (!field.label.trim()) {
                throw new BadRequestException('Every field needs a label');
            }
            if (CHOICE_TYPES.includes(field.type) && !field.options?.length) {
                throw new BadRequestException(`"${field.label}" needs at least one option`);
            }
        }
    }

    private addForm(form: Form): void {
        this.db.saveAll('forms', [...this.db.getAll('forms'), form]);
    }

    private replaceForm(form: Form): void {
        const forms = this.db.getAll('forms').map((f) => (f.id === form.id ? form : f));
        this.db.saveAll('forms', forms);
    }
}