import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { ScoringModule } from './scoring/scoring.module';
import { LoansModule } from './loans/loans.module';
import { UserModule } from './user/user.module';
import { AdminModule } from './admin/admin.module';
import { PrismaModule } from './prisma/prisma.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        ThrottlerModule.forRoot([
            {
                ttl: 60000,
                limit: 10,
            },
        ]),
        MongooseModule.forRoot(
            process.env.MONGO_URL || 'mongodb://localhost:27017/scoreso_logs',
        ),
        PrismaModule,
        AuthModule,
        UserModule,
        ScoringModule,
        LoansModule,
        AdminModule,
    ],
})
export class AppModule { }
