import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

// Bug fix #4: Do NOT extend Document directly – use HydratedDocument type alias instead.
// Extending Document in Mongoose v7+ causes TypeScript strict-mode conflicts.
export type TransactionLogDocument = HydratedDocument<TransactionLog>;

@Schema({ timestamps: true })
export class TransactionLog {
    @Prop({ required: true })
    userId: string;

    @Prop({ required: true })
    type: string; // MOMO_TRANSFER, BILL_PAYMENT, CASH_IN, CASH_OUT

    @Prop({ required: true })
    amount: number;

    @Prop({ required: true })
    phoneNumber: string;

    @Prop()
    provider: string; // MTN, Orange, Moov

    @Prop()
    description: string;

    @Prop({ default: Date.now })
    timestamp: Date;
}

export const TransactionLogSchema = SchemaFactory.createForClass(TransactionLog);
