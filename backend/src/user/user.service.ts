import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) { }

    async getProfile(userId: string) {
        return this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                scores: { orderBy: { createdAt: 'desc' }, take: 1 },
                circleMembers: { include: { user: true } }
            }
        });
    }

    async addToCircle(userId: string, friendPhoneNumber: string) {
        const friend = await this.prisma.user.findUnique({
            where: { phoneNumber: friendPhoneNumber }
        });

        if (!friend) throw new Error('Friend not found on ScoreSo');

        return this.prisma.circleMember.create({
            data: {
                userId,
                friendId: friend.id
            }
        });
    }

    // Analytics for Admin
    async getKpis() {
        const userCount = await this.prisma.user.count();
        const loanCount = await this.prisma.loanRequest.count();
        const totalVolume = await this.prisma.loanRequest.aggregate({
            _sum: { amount: true },
            where: { status: 'APPROVED' }
        });

        return {
            totalUsers: userCount,
            totalLoans: loanCount,
            approvedVolume: totalVolume._sum.amount || 0,
        };
    }
}
