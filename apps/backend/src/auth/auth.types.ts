import { Request } from 'express';
import { PublicUser } from '../users/users.service';

export default interface AuthRequest extends Request {
    user: PublicUser;
}