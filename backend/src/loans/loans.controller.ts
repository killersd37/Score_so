import { Controller, Post, Get, Put, UseGuards, Request, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { LoansService } from './loans.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Loans')
@Controller('loans')
export class LoansController {
    constructor(private loansService: LoansService) { }

    @Post('request')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Submit loan request' })
    createRequest(
        @Request() req,
        @Body() body: { amount: number; termMonths: number; purpose?: string }
    ) {
        return this.loansService.createRequest(req.user.id, body.amount, body.termMonths, body.purpose);
    }

    @Get('my-requests')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get my loan requests' })
    getMyRequests(@Request() req) {
        return this.loansService.getMyRequests(req.user.id);
    }

    @Get('active')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get active loans' })
    getActiveLoans(@Request() req) {
        return this.loansService.getMyActiveLoans(req.user.id);
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get loan details' })
    getLoanDetails(@Request() req, @Param('id') id: string) {
        return this.loansService.getLoanDetails(id, req.user.id);
    }

    @Post('repayment')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Make a repayment' })
    makeRepayment(
        @Request() req,
        @Body() body: { loanId: string; amount: number; paymentMethod?: string }
    ) {
        return this.loansService.makeRepayment(body.loanId, req.user.id, body.amount, body.paymentMethod);
    }

    @Get('repayments/history')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get repayment history' })
    getRepaymentHistory(@Request() req) {
        return this.loansService.getRepaymentHistory(req.user.id);
    }

    @Get('admin/all')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get all loan requests (admin)' })
    getAllRequests() {
        return this.loansService.getAllRequests();
    }

    @Put(':id/approve')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Approve loan request (admin/partner)' })
    approveLoan(@Param('id') id: string, @Body() body: { partnerId?: string }) {
        return this.loansService.updateStatus(id, 'APPROVED', body.partnerId);
    }

    @Put(':id/reject')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Reject loan request (admin/partner)' })
    rejectLoan(@Param('id') id: string) {
        return this.loansService.updateStatus(id, 'REJECTED');
    }
}