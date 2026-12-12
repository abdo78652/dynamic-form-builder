import { Role } from '../types';

export interface CreateUserDto {
    name: string;
    email: string;
    password: string;
    role: Role;
    itsId: string;
    active?: boolean;
}

export type UpdateUserDto = Partial<CreateUserDto>;