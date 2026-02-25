import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PdfService {
    constructor(private prisma: PrismaService) { }

    async generateFinancialPassport(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { scores: { take: 1, orderBy: { createdAt: 'desc' } } }
        });

        // In a real app, use PDFKit or similar. Here we return a mock URL/buffer.
        return {
            url: `https://storage.scoreso.ci/passports/${userId}.pdf`,
            generatedAt: new Date(),
            contentSummary: `Financial Passport for ${user.fullName || user.phoneNumber}. Score: ${user.scores[0]?.value || 'N/A'}`
        };
    }
}
