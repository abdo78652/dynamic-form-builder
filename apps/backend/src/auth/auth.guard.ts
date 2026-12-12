import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { DbService } from '../db/db.service';
import { toPublic } from '../users/users.service';
import AuthRequest from './auth.types';

const PUBLIC_PATHS = ['/api', '/api/auth/login'];

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private readonly db: DbService) { }

    canActivate(context: ExecutionContext): boolean {
        const req = context.switchToHttp().getRequest<AuthRequest>();

        if (PUBLIC_PATHS.includes(req.path)) {
            return true;
        }

        const userId = req.header('x-user-id');
        if (!userId) {
            throw new UnauthorizedException('Please log in');
        }

        const user = this.db
            .getAll('users')
            .find((u) => u.id === userId && u.active);
        if (!user) {
            throw new UnauthorizedException('Your session is not valid');
        }

        req.user = toPublic(user);
        return true;
    }
}