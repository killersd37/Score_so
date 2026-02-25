import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScoringService } from './scoring.service';
import { ScoringController } from './scoring.controller';
import { TransactionLog, TransactionLogSchema } from '../common/schemas/transaction-log.schema';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: TransactionLog.name, schema: TransactionLogSchema }]),
    ],
    controllers: [ScoringController],
    providers: [ScoringService],
    exports: [ScoringService],
})
export class ScoringModule { }
