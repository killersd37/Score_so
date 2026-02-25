import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
    constructor(private prisma: PrismaService) {}

    async getDashboardStats() {
        const [
            totalUsers,
            verifiedUsers,
            totalLoans,
            pendingLoans,
            approvedLoans,
            rejectedLoans,
            totalDisbursed,
            activeLoans,
        ] = await Promise.all([
            this.prisma.user.count({ where: { role: 'USER' } }),
            this.prisma.user.count({ where: { role: 'USER', isVerified: true } }),
            this.prisma.loanRequest.count(),
            this.prisma.loanRequest.count({ where: { status: 'PENDING' } }),
            this.prisma.loanRequest.count({ where: { status: 'APPROVED' } }),
            this.prisma.loanRequest.count({ where: { status: 'REJECTED' } }),
            this.prisma.loanRequest.aggregate({
                _sum: { approvedAmount: true },
                where: { status: { in: ['APPROVED', 'ACTIVE', 'REPAID'] } },
            }),
            this.prisma.loanRequest.count({ where: { status: { in: ['APPROVED', 'ACTIVE'] } } }),
        ]);

        const scores = await this.prisma.score.findMany({
            select: { value: true },
            orderBy: { createdAt: 'desc' },
            take: 100,
        });

        const avgScore = scores.length > 0
            ? scores.reduce((sum, s) => sum + s.value, 0) / scores.length
            : 0;

        return {
            users: {
                total: totalUsers,
                verified: verifiedUsers,
                pending: totalUsers - verifiedUsers,
            },
            loans: {
                total: totalLoans,
                pending: pendingLoans,
                approved: approvedLoans,
                rejected: rejectedLoans,
                active: activeLoans,
                totalDisbursed: totalDisbursed._sum.approvedAmount || 0,
            },
            scoring: {
                averageScore: Math.round(avgScore * 10) / 10,
                totalScores: scores.length,
            },
        };
    }

    async getAllUsers(page: number = 1, limit: number = 20) {
        const skip = (page - 1) * limit;
        
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    phoneNumber: true,
                    fullName: true,
                    role: true,
                    isVerified: true,
                    createdAt: true,
                    _count: {
                        select: {
                            scores: true,
                            loanRequests: true,
                        },
                    },
                },
            }),
            this.prisma.user.count(),
        ]);

        return {
            data: users,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }

    async getUserDetails(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                scores: { orderBy: { createdAt: 'desc' }, take: 5 },
                loanRequests: { orderBy: { createdAt: 'desc' } },
                circleMembers: true,
            },
        });

        if (!user) {
            throw new ForbiddenException('User not found');
        }

        return user;
    }

    async verifyUser(userId: string) {
        return this.prisma.user.update({
            where: { id: userId },
            data: { isVerified: true },
        });
    }

    async getAllLoans(filters?: { status?: string; page?: number; limit?: number }) {
        const page = filters?.page || 1;
        const limit = filters?.limit || 20;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (filters?.status) {
            where.status = filters.status;
        }

        const [loans, total] = await Promise.all([
            this.prisma.loanRequest.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { id: true, phoneNumber: true, fullName: true } },
                    partner: true,
                },
            }),
            this.prisma.loanRequest.count({ where }),
        ]);

        return {
            data: loans,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }

    async getPartners() {
        return this.prisma.partner.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: { select: { loanRequests: true } },
            },
        });
    }

    async createPartner(data: { name: string; type: string; email?: string; phoneNumber?: string }) {
        return this.prisma.partner.create({ data });
    }

    async getSystemConfig() {
        const configs = await this.prisma.systemConfig.findMany();
        const configMap: Record<string, string> = {};
        configs.forEach(c => { configMap[c.key] = c.value; });
        return configMap;
    }

    async updateSystemConfig(key: string, value: string) {
        return this.prisma.systemConfig.upsert({
            where: { key },
            update: { value },
            create: { key, value },
        });
    }

    async getAIStats() {
        const scores = await this.prisma.score.findMany({
            orderBy: { createdAt: 'desc' },
            take: 1000,
        });

        if (scores.length === 0) {
            return { message: 'No scoring data available' };
        }

        const distribution = {
            excellent: scores.filter(s => s.value >= 80).length,
            good: scores.filter(s => s.value >= 60 && s.value < 80).length,
            fair: scores.filter(s => s.value >= 40 && s.value < 60).length,
            poor: scores.filter(s => s.value < 40).length,
        };

        const avgFeatures = {
            regularity: scores.reduce((sum, s) => sum + (s.regularityScore || 0), 0) / scores.length,
            seniority: scores.reduce((sum, s) => sum + (s.seniorityScore || 0), 0) / scores.length,
            diversification: scores.reduce((sum, s) => sum + (s.diversificationScore || 0), 0) / scores.length,
            amount: scores.reduce((sum, s) => sum + (s.amountScore || 0), 0) / scores.length,
            network: scores.reduce((sum, s) => sum + (s.networkScore || 0), 0) / scores.length,
        };

        return {
            totalScores: scores.length,
            distribution,
            averageFeatures: avgFeatures,
            weights: {
                regularity: 0.30,
                seniority: 0.20,
                diversification: 0.15,
                amount: 0.25,
                network: 0.10,
            },
        };
    }
}