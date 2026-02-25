-- Migration complète Score'So v2

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create Enums
CREATE TYPE "Role" AS ENUM ('USER', 'PARTNER', 'ADMIN');
CREATE TYPE "LoanStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'REPAID', 'ACTIVE');
CREATE TYPE "TransactionType" AS ENUM ('CASH_IN', 'CASH_OUT', 'MOMO_TRANSFER', 'BILL_PAYMENT', 'AIRTIME_PURCHASE');
CREATE TYPE "TransactionProvider" AS ENUM ('MTN', 'ORANGE', 'MOOV');
CREATE TYPE "RepaymentStatus" AS ENUM ('PENDING', 'PAID', 'PARTIAL', 'OVERDUE');

-- Create Tables
CREATE TABLE "User" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "phoneNumber" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "fullName" TEXT,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "invitedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Score" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "value" INTEGER NOT NULL,
    "amountEligible" DOUBLE PRECISION NOT NULL,
    "regularityScore" DOUBLE PRECISION NOT NULL,
    "seniorityScore" DOUBLE PRECISION NOT NULL,
    "diversificationScore" DOUBLE PRECISION NOT NULL,
    "amountScore" DOUBLE PRECISION NOT NULL,
    "networkScore" DOUBLE PRECISION NOT NULL,
    "features" JSONB NOT NULL,
    "userId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Score_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Transaction" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "type" "TransactionType" NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "provider" "TransactionProvider" NOT NULL,
    "description" TEXT,
    "phoneNumber" TEXT,
    "reference" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "fees" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LoanRequest" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "amount" DOUBLE PRECISION NOT NULL,
    "termMonths" INTEGER NOT NULL,
    "purpose" TEXT,
    "status" "LoanStatus" NOT NULL DEFAULT 'PENDING',
    "userId" UUID NOT NULL,
    "partnerId" UUID,
    "approvedAmount" DOUBLE PRECISION,
    "interestRate" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    "monthlyPayment" DOUBLE PRECISION,
    "totalRepayment" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "LoanRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LoanRepayment" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "loanRequestId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "paymentMethod" TEXT NOT NULL DEFAULT 'MOMO',
    "reference" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT,
    "status" "RepaymentStatus" NOT NULL DEFAULT 'PENDING',
    "dueDate" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LoanRepayment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Partner" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "email" TEXT,
    "phoneNumber" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Partner_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CircleMember" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "friendId" TEXT NOT NULL,
    "trustLevel" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CircleMember_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SystemConfig" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SystemConfig_pkey" PRIMARY KEY ("id")
);

-- Create Indexes
CREATE UNIQUE INDEX "User_phoneNumber_key" ON "User"("phoneNumber");
CREATE INDEX "User_phoneNumber_idx" ON "User"("phoneNumber");
CREATE INDEX "Score_userId_idx" ON "Score"("userId");
CREATE INDEX "Transaction_userId_idx" ON "Transaction"("userId");
CREATE INDEX "Transaction_createdAt_idx" ON "Transaction"("createdAt");
CREATE INDEX "LoanRequest_userId_idx" ON "LoanRequest"("userId");
CREATE INDEX "LoanRequest_status_idx" ON "LoanRequest"("status");
CREATE INDEX "LoanRepayment_userId_idx" ON "LoanRepayment"("userId");
CREATE INDEX "LoanRepayment_loanRequestId_idx" ON "LoanRepayment"("loanRequestId");
CREATE UNIQUE INDEX "Transaction_reference_key" ON "Transaction"("reference");
CREATE UNIQUE INDEX "LoanRepayment_reference_key" ON "LoanRepayment"("reference");
CREATE UNIQUE INDEX "SystemConfig_key_key" ON "SystemConfig"("key");

-- Add Foreign Keys
ALTER TABLE "Score" ADD CONSTRAINT "Score_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LoanRequest" ADD CONSTRAINT "LoanRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LoanRequest" ADD CONSTRAINT "LoanRequest_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "Partner"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LoanRepayment" ADD CONSTRAINT "LoanRepayment_loanRequestId_fkey" FOREIGN KEY ("loanRequestId") REFERENCES "LoanRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LoanRepayment" ADD CONSTRAINT "LoanRepayment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CircleMember" ADD CONSTRAINT "CircleMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Insert default partners
INSERT INTO "Partner" ("id", "name", "type", "createdAt") VALUES 
    (gen_random_uuid(), 'SGB CI', 'Bank', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'ADVANS CI', 'MFI', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Bank of Africa', 'Bank', CURRENT_TIMESTAMP);

-- Insert default system configs
INSERT INTO "SystemConfig" ("id", "key", "value", "updatedAt") VALUES 
    (gen_random_uuid(), 'DEFAULT_INTEREST_RATE', '5.0', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'MAX_LOAN_AMOUNT', '500000', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'MIN_LOAN_AMOUNT', '10000', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'MAX_TERM_MONTHS', '36', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'AI_MODEL_VERSION', '1.0.0', CURRENT_TIMESTAMP);