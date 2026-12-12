import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Role, User } from '../types';
import { DbService } from '../db/db.service';
import { CreateUserDto, UpdateUserDto } from './user.dto';
import { randomUUID } from 'crypto';

export type PublicUser = Omit<User, 'password'>;
const ROLES: Role[] = ['admin', 'designer', 'respondent'];
const ITS_PATTERN = /^\d{8}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function toPublic(user: User): PublicUser {
    const { password: _password, ...publicUser } = user;
    return publicUser;
}


@Injectable()
export class UsersService {
    constructor(private readonly db: DbService) { }

    getAllUsers(search?: string): PublicUser[] {
        const users = this.db.getAll('users');
        const term = search?.trim().toLowerCase();
        const result = term
            ? users.filter((u) =>
                [u.name, u.email, u.itsId].some((value) =>
                    value.toLowerCase().includes(term),
                ),
            )
            : users;
        return result.map(toPublic);
    }
    getUser(id: string): PublicUser {
        return toPublic(this.checkUserExists(id));
    }

    private checkUserExists(id: string, users = this.db.getAll('users')): User {
        const user = users.find((u) => u.id === id);
        if (!user) {
            throw new NotFoundException(`User ${id} not found`);
        }
        return user;
    }

    createUser(input: CreateUserDto): PublicUser {
        const users = this.db.getAll('users');
        this.validate(input, users);

        const user: User = {
            id: `u_${randomUUID().slice(0, 8)}`,
            name: input.name.trim(),
            email: input.email.trim().toLowerCase(),
            password: input.password,
            role: input.role,
            itsId: input.itsId.trim(),
            active: input.active ?? true,
            createdAt: new Date().toISOString(),
        };

        this.db.saveAll('users', [...users, user]);
        return toPublic(user);
    }

    update(id: string, input: UpdateUserDto): PublicUser {
        const users = this.db.getAll('users');
        const existing = this.checkUserExists(id, users);

        const updated: User = {
            ...existing,
            name: input.name?.trim() ?? existing.name,
            email: input.email?.trim().toLowerCase() ?? existing.email,
            password: input.password ?? existing.password,
            role: input.role ?? existing.role,
            itsId: input.itsId?.trim() ?? existing.itsId,
            active: input.active ?? existing.active,
        };

        this.validate(updated, users, id);

        const losesAdmin =
            existing.role === 'admin' && (updated.role !== 'admin' || !updated.active);
        if (losesAdmin) {
            this.ensureNotLastAdmin(users, id);
        }

        this.db.saveAll(
            'users',
            users.map((u) => (u.id === id ? updated : u)),
        );
        return toPublic(updated);
    }

    remove(id: string, currentUserId: string): void {
        if (id === currentUserId) {
            throw new BadRequestException('You cannot delete your own account');
        }
        const users = this.db.getAll('users');
        const user = this.checkUserExists(id, users);
        if (user.role === 'admin') {
            this.ensureNotLastAdmin(users, id);
        }
        this.db.saveAll(
            'users',
            users.filter((u) => u.id !== id),
        );
    }

    private validate(input: CreateUserDto, users: User[], ignoreId?: string): void {
        const { name, email, password, role, itsId } = input;

        if (!name?.trim()) throw new BadRequestException('Name is required');
        if (!email?.trim()) throw new BadRequestException('Email is required');
        if (!password) throw new BadRequestException('Password is required');
        if (!EMAIL_PATTERN.test(email.trim())) {
            throw new BadRequestException('Email is not valid');
        }
        if (!ROLES.includes(role)) {
            throw new BadRequestException('Role must be admin, designer or respondent');
        }
        if (!ITS_PATTERN.test(itsId?.trim() ?? '')) {
            throw new BadRequestException('ITS ID must be exactly 8 digits');
        }

        const others = users.filter((u) => u.id !== ignoreId);
        if (others.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
            throw new BadRequestException('Email is already in use');
        }
        if (others.some((u) => u.itsId === itsId.trim())) {
            throw new BadRequestException('ITS ID is already in use');
        }
    }

    private ensureNotLastAdmin(users: User[], id: string): void {
        const otherActiveAdmins = users.filter(
            (u) => u.role === 'admin' && u.active && u.id !== id,
        );
        if (otherActiveAdmins.length === 0) {
            throw new BadRequestException('Cannot remove or demote the last active admin');
        }
    }

}
