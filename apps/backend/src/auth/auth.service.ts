import { Injectable, UnauthorizedException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { PublicUser, toPublic } from '../users/users.service';

@Injectable()
export class AuthService {
    constructor(private readonly db: DbService) { }

    login(email: string, password: string): PublicUser {
        const user = this.db
            .getAll('users')
            .find((u) => u.email.toLowerCase() === email?.trim().toLowerCase());

        if (!user || user.password !== password || !user.active) {
            throw new UnauthorizedException('Invalid email or password');
        }
        return toPublic(user);
    }
}