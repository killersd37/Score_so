import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LoansService {
    constructor(private prisma: PrismaService) { }

    async createRequest(userId: string, amount: number, termMonths: number, purpose?: string) {
        const latestScore = await this.prisma.score.findFirst({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });

        if (!latestScore) {
            throw new BadRequestException('No score found. Please calculate your score first.');
        }

        if (latestScore.amountEligible < amount) {
            throw new BadRequestException(`Amount exceeds your eligible limit of ${latestScore.amountEligible} XOF`);
        }

        const interestRate = 5.0;
        const monthlyRate = interestRate / 100 / 12;
        const monthlyPayment = (amount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1);
        const totalRepayment = monthlyPayment * termMonths;

        const loan = await this.prisma.loanRequest.create({
            data: {
                userId,
                amount,
                termMonths,
                purpose,
                status: 'PENDING',
                approvedAmount: amount,
                interestRate,
                monthlyPayment: Math.round(monthlyPayment),
                totalRepayment: Math.round(totalRepayment),
            },
        });

        await this.createRepaymentSchedule(loan.id, userId, monthlyPayment, termMonths);

        return loan;
    }

    private async createRepaymentSchedule(loanId: string, userId: string, monthlyPayment: number, termMonths: number) {
        const dueDate = new Date();
        dueDate.setMonth(dueDate.getMonth() + 1);

        for (let i = 0; i < termMonths; i++) {
            const paymentDueDate = new Date(dueDate);
            paymentDueDate.setMonth(paymentDueDate.getMonth() + i);

            await this.prisma.loanRepayment.create({
                data: {
                    loanRequestId: loanId,
                    userId,
                    amount: Math.round(monthlyPayment),
                    dueDate: paymentDueDate,
                    status: 'PENDING',
                },
            });
        }
    }

    async getMyRequests(userId: string) {
        return this.prisma.loanRequest.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            include: { 
                partner: true,
                repayments: true,
            },
        });
    }

    async getMyActiveLoans(userId: string) {
        return this.prisma.loanRequest.findMany({
            where: { 
                userId,
                status: { in: ['APPROVED', 'ACTIVE'] },
            },
            orderBy: { createdAt: 'desc' },
            include: { repayments: true },
        });
    }

    async getLoanDetails(id: string, userId: string) {
        const loan = await this.prisma.loanRequest.findFirst({
            where: { id, userId },
            include: { 
                user: { select: { id: true, phoneNumber: true, fullName: true } },
                partner: true,
                repayments: { orderBy: { dueDate: 'asc' } },
            },
        });

        if (!loan) {
            throw new NotFoundException('Loan not found');
        }

        return loan;
    }

    async getAllRequests() {
        return this.prisma.loanRequest.findMany({
            include: { 
                user: { select: { id: true, phoneNumber: true, fullName: true, isVerified: true } },
                partner: true,
                repayments: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async updateStatus(id: string, status: 'APPROVED' | 'REJECTED' | 'ACTIVE' | 'REPAID', partnerId?: string) {
        return this.prisma.loanRequest.update({
            where: { id },
            data: { status, partnerId },
        });
    }

    async makeRepayment(loanId: string, userId: string, amount: number, paymentMethod: string = 'MOMO') {
        const loan = await this.prisma.loanRequest.findFirst({
            where: { id: loanId, userId },
            include: { repayments: true },
        });

        if (!loan) {
            throw new NotFoundException('Loan not found');
        }

        const pendingRepayments = loan.repayments.filter(r => r.status === 'PENDING');
        
        if (pendingRepayments.length === 0) {
            throw new BadRequestException('No pending repayments');
        }

        const nextPayment = pendingRepayments[0];
        
        if (amount < nextPayment.amount) {
            throw new BadRequestException(`Minimum payment is ${nextPayment.amount} XOF`);
        }

        await this.prisma.loanRepayment.update({
            where: { id: nextPayment.id },
            data: { 
                status: 'PAID',
                paidAt: new Date(),
            },
        });

        const remainingAmount = amount - nextPayment.amount;
        if (remainingAmount > 0 && pendingRepayments.length > 1) {
            const nextNextPayment = pendingRepayments[1];
            await this.prisma.loanRepayment.update({
                where: { id: nextNextPayment.id },
                data: { amount: nextNextPayment.amount - remainingAmount },
            });
        }

        const stillPending = await this.prisma.loanRepayment.count({
            where: { loanRequestId: loanId, status: 'PENDING' },
        });

        if (stillPending === 0) {
            await this.prisma.loanRequest.update({
                where: { id: loanId },
                data: { status: 'REPAID' },
            });
        }

        return { success: true, message: 'Payment recorded successfully' };
    }

    async getRepaymentHistory(userId: string) {
        return this.prisma.loanRepayment.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            include: { loanRequest: true },
        });
    }
}