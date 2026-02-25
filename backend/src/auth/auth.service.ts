import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto) {
        const existing = await this.prisma.user.findUnique({
            where: { phoneNumber: dto.phoneNumber },
        });

        if (existing) {
            throw new BadRequestException('Phone number already registered');
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);

        const user = await this.prisma.user.create({
            data: {
                phoneNumber: dto.phoneNumber,
                password: hashedPassword,
                fullName: dto.fullName,
            },
        });

        return this.generateTokens(user.id, user.phoneNumber, user.role);
    }

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: { phoneNumber: dto.phoneNumber },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isMatch = await bcrypt.compare(dto.password, user.password);
        if (!isMatch) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return this.generateTokens(user.id, user.phoneNumber, user.role);
    }

    private async generateTokens(userId: string, phoneNumber: string, role: string) {
        const payload = { sub: userId, phoneNumber, role };
        return {
            access_token: this.jwtService.sign(payload),
            user: { id: userId, phoneNumber, role },
        };
    }

    // OTP Simulation
    async verifyOtp(phoneNumber: string, code: string) {
        // In MVP, we just accept '123456'
        if (code === '123456') {
            await this.prisma.user.update({
                where: { phoneNumber },
                data: { isVerified: true },
            });
            return { status: 'verified' };
        }
        throw new BadRequestException('Invalid OTP');
    }
}
