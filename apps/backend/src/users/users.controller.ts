import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { requireRole } from '../auth/require-role';
import type AuthRequest from '../auth/auth.types';
import type { CreateUserDto, UpdateUserDto } from './user.dto';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get()
    getAllUsers(@Req() req: AuthRequest, @Query('search') search?: string) {
        requireRole(req.user, 'admin');
        return this.usersService.getAllUsers(search);
    }

    @Get(':id')
    findOne(@Req() req: AuthRequest, @Param('id') id: string) {
        requireRole(req.user, 'admin');
        return this.usersService.getUser(id);
    }

    @Post()
    create(@Req() req: AuthRequest, @Body() body: CreateUserDto) {
        requireRole(req.user, 'admin');
        return this.usersService.createUser(body);
    }

    @Put(':id')
    update(@Req() req: AuthRequest, @Param('id') id: string, @Body() body: UpdateUserDto) {
        requireRole(req.user, 'admin');
        return this.usersService.update(id, body);
    }

    @Delete(':id')
    @HttpCode(204)
    remove(@Param('id') id: string, @Req() req: AuthRequest) {
        requireRole(req.user, 'admin');
        this.usersService.remove(id, req.user.id);
    }
}
