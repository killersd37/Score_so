import { Controller, Post, Get, UseGuards, Request, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ScoringService } from './scoring.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Scoring')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('scoring')
export class ScoringController {
    constructor(private scoringService: ScoringService) { }

    @Post('simulate-momo')
    @ApiOperation({ summary: 'Simulate Mobile Money transactions (90 days)' })
    simulate(@Request() req) {
        return this.scoringService.generateTransactions(req.user.id, req.user.phoneNumber);
    }

    @Post('generate-transactions')
    @ApiOperation({ summary: 'Generate transaction history' })
    @ApiQuery({ name: 'days', required: false, type: Number })
    generateTransactions(
        @Request() req,
        @Query('days') days: string = '90'
    ) {
        return this.scoringService.generateTransactions(req.user.id, req.user.phoneNumber, parseInt(days));
    }

    @Post('calculate')
    @ApiOperation({ summary: 'Calculate credit score based on transactions' })
    calculate(@Request() req) {
        return this.scoringService.calculateScore(req.user.id);
    }

    @Get('latest')
    @ApiOperation({ summary: 'Get latest credit score' })
    getLatest(@Request() req) {
        return this.scoringService.getLatestScore(req.user.id);
    }

    @Get('history')
    @ApiOperation({ summary: 'Get score history' })
    getHistory(@Request() req) {
        return this.scoringService.getScoreHistory(req.user.id);
    }

    @Post('simulate-loan')
    @ApiOperation({ summary: 'Simulate loan calculation' })
    simulateLoan(
        @Request() req,
        @Body() body: { amount: number; termMonths: number }
    ) {
        return this.scoringService.simulateLoan(body.amount, body.termMonths, req.user.id);
    }
}