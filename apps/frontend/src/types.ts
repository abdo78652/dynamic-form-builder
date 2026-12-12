export type Role = 'admin' | 'designer' | 'respondent';

export interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    role: Role;
    active: boolean;
    createdAt: string;
    itsId: string;
}

export type FieldType = 'text' | 'textarea' | 'number' | 'email' | 'mobile' | 'itsId' | 'dropdown' | 'radio' | 'checkbox' | 'date' | 'rating' | 'multiselect' | 'rating' | 'group';

export interface FieldValidation {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
}

export interface Field {
    id: string;
    type: FieldType;
    label: string;
    placeholder?: string;
    options?: string[];
    validation?: FieldValidation;
    children?: Field[];
    showWhen?: FieldCondition;
    requiredWhen?: FieldCondition;
    helpText?: string;
    maxRating?: number;
}

export type ConditionOperator = 'equals' | 'notEquals' | 'contains' | 'isEmpty' | 'isNotEmpty' | 'lessThan';

export interface FieldCondition {
    fieldId: string;
    operator: ConditionOperator;
    value?: string
}

export type FormStatus = 'draft' | 'published' | 'closed';

export interface Form {
    id: string;
    title: string;
    description?: string;
    status: FormStatus;
    fields: Field[];
    createdBy: string;
    createdAt: string;
    updatedAt: string;
    publishedAt?: string;
    openAt?: string;
    closeAt?: string;
}

export type GroupRow = Record<string, string | string[]>

export type AnswerValue = string | string[] | GroupRow[];

export interface Submission {
    id: string;
    formId: string;
    submittedBy: string;
    itsId: string;
    answers: Record<string, AnswerValue>;
    submittedAt: string;
}

export interface Database {
    users: User[],
    files: File[],
    submissions: Submission[]
}

export type PublicUser = Omit<User, 'password'>;
