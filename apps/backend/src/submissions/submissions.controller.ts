import { Body, Controller, Get, Param, Post, Req, Query } from '@nestjs/common';
import type AuthRequest from '../auth/auth.types';
import { Answers } from '../logic/form-logic';
import { requireRole } from '../auth/require-role';
import { type SubmissionQuery, SubmissionsService } from './submissions.service';

@Controller()
export class SubmissionsController {
    constructor(private readonly submissionsService: SubmissionsService) { }

    @Post('forms/:formId/submissions')
    create(
        @Param('formId') formId: string,
        @Body() body: { answers: Answers },
        @Req() req: AuthRequest,
    ) {
        return this.submissionsService.create(formId, body.answers, req.user);
    }

    @Get('submissions/mine')
    findMine(@Req() req: AuthRequest) {
        return this.submissionsService.findMine(req.user);
    }

    @Get('forms/:formId/submissions')
    findForForm(
        @Param('formId') formId: string,
        @Query() query: SubmissionQuery,
        @Req() req: AuthRequest,
    ) {
        requireRole(req.user, 'admin', 'designer');
        return this.submissionsService.findForForm(formId, query, req.user);
    }

    @Get('submissions/:id')
    findOne(@Param('id') id: string, @Req() req: AuthRequest) {
        requireRole(req.user, 'admin', 'designer');
        return this.submissionsService.findOne(id, req.user);
    }

    @Get('dashboard/stats')
    getStats(@Req() req: AuthRequest) {
        requireRole(req.user, 'admin', 'designer');
        return this.submissionsService.getStats(req.user);
    }
}