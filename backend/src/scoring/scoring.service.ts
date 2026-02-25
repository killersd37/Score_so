import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { TransactionType, TransactionProvider } from '@prisma/client';

interface ScoringFeatures {
  regularityScore: number;
  seniorityScore: number;
  diversificationScore: number;
  amountScore: number;
  networkScore: number;
}

@Injectable()
export class ScoringService {
  private aiServiceUrl: string;
  private readonly WEIGHTS = {
    regularity: 0.30,
    seniority: 0.20,
    diversification: 0.15,
    amount: 0.25,
    network: 0.10,
  };

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    this.aiServiceUrl = this.configService.get('AI_SERVICE_URL') || 'http://localhost:8000';
  }

  async generateTransactions(userId: string, phoneNumber: string, days: number = 90): Promise<{ count: number; totalAmount: number }> {
    const types: TransactionType[] = ['CASH_IN', 'CASH_OUT', 'MOMO_TRANSFER', 'BILL_PAYMENT', 'AIRTIME_PURCHASE'];
    const providers: TransactionProvider[] = ['MTN', 'ORANGE', 'MOOV'];

    const transactions = [];
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    for (let i = 0; i < 60 + Math.floor(Math.random() * 40); i++) {
      const daysAgo = Math.floor(Math.random() * days);
      const type = types[Math.floor(Math.random() * types.length)];
      const isInflow = type === 'CASH_IN';
      
      transactions.push({
        userId,
        phoneNumber,
        type,
        amount: Math.floor(Math.random() * 50000) + 500,
        provider: providers[Math.floor(Math.random() * providers.length)],
        description: `${type} transaction`,
        reference: `TXN${Date.now()}${i}`,
        status: 'COMPLETED',
        fees: type === 'CASH_OUT' ? Math.floor(Math.random() * 500) + 100 : 0,
        createdAt: new Date(now - daysAgo * dayMs),
      });
    }

    for (const t of transactions) {
      await this.prisma.transaction.create({ data: t });
    }

    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
    return { count: transactions.length, totalAmount };
  }

  async calculateFeatures(userId: string): Promise<ScoringFeatures> {
    const transactions = await this.prisma.transaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 90,
    });

    if (transactions.length === 0) {
      return {
        regularityScore: 0,
        seniorityScore: 0,
        diversificationScore: 0,
        amountScore: 0,
        networkScore: 0,
      };
    }

    const regularityScore = this.calculateRegularity(transactions);
    const seniorityScore = this.calculateSeniority(transactions);
    const diversificationScore = this.calculateDiversification(transactions);
    const amountScore = this.calculateAmountScore(transactions);
    const networkScore = this.calculateNetworkScore(transactions);

    return {
      regularityScore,
      seniorityScore,
      diversificationScore,
      amountScore,
      networkScore,
    };
  }

  private calculateRegularity(transactions: any[]): number {
    if (transactions.length < 10) return 0;
    
    const dayMs = 24 * 60 * 60 * 1000;
    const firstTx = new Date(transactions[transactions.length - 1].createdAt).getTime();
    const lastTx = new Date(transactions[0].createdAt).getTime();
    const periodDays = (lastTx - firstTx) / dayMs || 1;
    
    const transactionsPerDay = transactions.length / periodDays;
    const idealFrequency = 1;
    const regularity = Math.min(transactionsPerDay / idealFrequency, 1);
    
    return Math.round(regularity * 100) / 100;
  }

  private calculateSeniority(transactions: any[]): number {
    const oldestTx = transactions[transactions.length - 1];
    const createdAt = new Date(oldestTx.createdAt).getTime();
    const now = Date.now();
    const daysSinceFirst = (now - createdAt) / (24 * 60 * 60 * 1000);
    
    const maxSeniority = 365;
    return Math.min(daysSinceFirst / maxSeniority, 1);
  }

  private calculateDiversification(transactions: any[]): number {
    const typeCounts = new Map<string, number>();
    transactions.forEach(t => {
      typeCounts.set(t.type, (typeCounts.get(t.type) || 0) + 1);
    });
    
    const diversityRatio = typeCounts.size / 5;
    return Math.min(diversityRatio, 1);
  }

  private calculateAmountScore(transactions: any[]): number {
    const cashIn = transactions.filter(t => t.type === 'CASH_IN');
    if (cashIn.length === 0) return 0;
    
    const avgAmount = cashIn.reduce((sum, t) => sum + t.amount, 0) / cashIn.length;
    const maxExpected = 50000;
    
    return Math.min(avgAmount / maxExpected, 1);
  }

  private calculateNetworkScore(transactions: any[]): number {
    const uniqueReceivers = new Set(
      transactions
        .filter(t => t.type === 'MOMO_TRANSFER' && t.phoneNumber)
        .map(t => t.phoneNumber)
    );
    
    return Math.min(uniqueReceivers.size / 10, 1);
  }

  async calculateScore(userId: string): Promise<any> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const features = await this.calculateFeatures(userId);

    let aiScore = 50;
    try {
      const response = await axios.post(`${this.aiServiceUrl}/score`, {
        transaction_frequency: features.diversificationScore,
        average_amount: features.amountScore * 50000,
        regularity_score: features.regularityScore,
        diversification_index: features.diversificationScore,
        account_seniority_days: features.seniorityScore * 365,
      });
      aiScore = response.data.score || 50;
    } catch (error) {
      const weightedSum = 
        features.regularityScore * this.WEIGHTS.regularity * 100 +
        features.seniorityScore * this.WEIGHTS.seniority * 100 +
        features.diversificationScore * this.WEIGHTS.diversification * 100 +
        features.amountScore * this.WEIGHTS.amount * 100 +
        features.networkScore * this.WEIGHTS.network * 100;
      aiScore = Math.round(weightedSum);
    }

    const transactions = await this.prisma.transaction.findMany({
      where: { userId },
    });
    
    const inflow = transactions
      .filter(t => t.type === 'CASH_IN')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyInflow = inflow / 3;
    const amountEligible = Math.round(Math.min(monthlyInflow * 0.7, 500000));

    const score = await this.prisma.score.create({
      data: {
        value: aiScore,
        amountEligible,
        regularityScore: features.regularityScore,
        seniorityScore: features.seniorityScore,
        diversificationScore: features.diversificationScore,
        amountScore: features.amountScore,
        networkScore: features.networkScore,
        features: features as any,
        userId: user.id,
      },
    });

    return score;
  }

  async getLatestScore(userId: string) {
    return this.prisma.score.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getScoreHistory(userId: string) {
    return this.prisma.score.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }

  async simulateLoan(
    amount: number, 
    termMonths: number, 
    userId: string
  ): Promise<{ monthlyPayment: number; totalRepayment: number; interest: number; eligible: boolean }> {
    const latestScore = await this.getLatestScore(userId);
    
    if (!latestScore) {
      return { monthlyPayment: 0, totalRepayment: 0, interest: 0, eligible: false };
    }

    const eligible = amount <= latestScore.amountEligible && amount > 0 && termMonths > 0 && termMonths <= 36;
    
    if (!eligible) {
      return { 
        monthlyPayment: amount, 
        totalRepayment: amount, 
        interest: 0, 
        eligible: false 
      };
    }

    const interestRate = 5.0;
    const monthlyRate = interestRate / 100 / 12;
    const monthlyPayment = eligible 
      ? (amount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1)
      : 0;
    const totalRepayment = monthlyPayment * termMonths;
    const interest = totalRepayment - amount;

    return {
      monthlyPayment: Math.round(monthlyPayment),
      totalRepayment: Math.round(totalRepayment),
      interest: Math.round(interest),
      eligible: true,
    };
  }
}