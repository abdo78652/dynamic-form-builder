import { ForbiddenException } from '@nestjs/common';
import { Role } from '../types';
import { PublicUser } from '../users/users.service';

export function requireRole(user: PublicUser, ...roles: Role[]): void {
    if (!roles.includes(user.role)) {
        throw new ForbiddenException('You do not have permission to do this');
    }
}