import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Req } from '@nestjs/common';
import type AuthRequest from '../auth/auth.types';
import { type FormInput, FormsService } from './forms.service';
import { requireRole } from '../auth/require-role';

@Controller('forms')
export class FormsController {
    constructor(private readonly formsService: FormsService) { }

    @Get()
    findAll(@Req() req: AuthRequest) {
        requireRole(req.user, 'admin', 'designer');
        return this.formsService.getAllForms();
    }

    @Get('available')
    findAvailable() {
        return this.formsService.getAllOpenForms();
    }

    @Get(':id')
    findOne(@Param('id') id: string, @Req() req: AuthRequest) {
        return this.formsService.getSelectedForm(id, req.user);
    }

    @Post()
    create(@Req() req: AuthRequest) {
        requireRole(req.user, 'admin', 'designer');
        return this.formsService.create(req.user);
    }

    @Put(':id')
    update(@Param('id') id: string, @Body() body: FormInput, @Req() req: AuthRequest) {
        requireRole(req.user, 'admin', 'designer');
        return this.formsService.update(id, body, req.user);
    }

    @Post(':id/publish')
    @HttpCode(200)
    publish(@Param('id') id: string, @Req() req: AuthRequest) {
        requireRole(req.user, 'admin', 'designer');
        return this.formsService.publish(id, req.user);
    }

    @Post(':id/close')
    @HttpCode(200)
    close(@Param('id') id: string, @Req() req: AuthRequest) {
        requireRole(req.user, 'admin', 'designer');
        return this.formsService.close(id, req.user);
    }

    @Post(':id/duplicate')
    duplicate(@Param('id') id: string, @Req() req: AuthRequest) {
        requireRole(req.user, 'admin', 'designer');
        return this.formsService.duplicate(id, req.user);
    }

    @Delete(':id')
    @HttpCode(204)
    remove(@Param('id') id: string, @Req() req: AuthRequest) {
        requireRole(req.user, 'admin', 'designer');
        this.formsService.remove(id, req.user);
    }
}