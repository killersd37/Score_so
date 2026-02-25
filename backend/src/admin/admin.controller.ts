import { Controller, Get, Post, Put, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin')
export class AdminController {
    constructor(private adminService: AdminService) {}

    @Get('dashboard')
    @ApiOperation({ summary: 'Get admin dashboard statistics' })
    getDashboard() {
        return this.adminService.getDashboardStats();
    }

    @Get('users')
    @ApiOperation({ summary: 'Get all users' })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    getUsers(
        @Query('page') page?: string,
        @Query('limit') limit?: string
    ) {
        return this.adminService.getAllUsers(
            page ? parseInt(page) : 1,
            limit ? parseInt(limit) : 20
        );
    }

    @Get('users/:id')
    @ApiOperation({ summary: 'Get user details' })
    getUserDetails(@Param('id') id: string) {
        return this.adminService.getUserDetails(id);
    }

    @Put('users/:id/verify')
    @ApiOperation({ summary: 'Verify user' })
    verifyUser(@Param('id') id: string) {
        return this.adminService.verifyUser(id);
    }

    @Get('loans')
    @ApiOperation({ summary: 'Get all loans' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    getLoans(
        @Query('status') status?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string
    ) {
        return this.adminService.getAllLoans({
            status,
            page: page ? parseInt(page) : 1,
            limit: limit ? parseInt(limit) : 20,
        });
    }

    @Get('partners')
    @ApiOperation({ summary: 'Get all partners' })
    getPartners() {
        return this.adminService.getPartners();
    }

    @Post('partners')
    @ApiOperation({ summary: 'Create partner' })
    createPartner(@Request() req) {
        return this.adminService.createPartner(req.body);
    }

    @Get('config')
    @ApiOperation({ summary: 'Get system configuration' })
    getConfig() {
        return this.adminService.getSystemConfig();
    }

    @Put('config/:key')
    @ApiOperation({ summary: 'Update system configuration' })
    updateConfig(@Param('key') key: string, @Request() req) {
        return this.adminService.updateSystemConfig(key, req.body.value);
    }

    @Get('ai/stats')
    @ApiOperation({ summary: 'Get AI scoring statistics' })
    getAIStats() {
        return this.adminService.getAIStats();
    }
}