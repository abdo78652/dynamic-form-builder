import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import type LoginDto from './auth.dto';
import type AuthRequest from './auth.types';



@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('login')
    @HttpCode(200)
    login(@Body() body: LoginDto) {
        return this.authService.login(body.email, body.password);
    }

    @Get('me')
    me(@Req() req: AuthRequest) {
        return req.user;
    }
}