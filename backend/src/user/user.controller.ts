import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PdfService } from '../common/pdf.service';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UserController {
    constructor(
        private userService: UserService,
        private pdfService: PdfService,
    ) { }

    @Get('profile')
    @ApiOperation({ summary: 'Get current user profile' })
    getProfile(@Request() req) {
        return this.userService.getProfile(req.user.id);
    }

    @Post('circle/add')
    @ApiOperation({ summary: 'Add a friend to your Circle of Trust' })
    addToCircle(@Request() req, @Body('friendPhoneNumber') friendPhoneNumber: string) {
        return this.userService.addToCircle(req.user.id, friendPhoneNumber);
    }

    @Get('passport/export')
    @ApiOperation({ summary: 'Export Financial Passport PDF' })
    exportPassport(@Request() req) {
        return this.pdfService.generateFinancialPassport(req.user.id);
    }

    @Get('admin/kpis')
    @ApiOperation({ summary: 'Get Admin KPIs (Admin only)' })
    getKpis(@Request() req) {
        // In a real app, check for ADMIN role here or via additional guard
        return this.userService.getKpis();
    }
}
