-- CreateEnum
CREATE TYPE "CallbackRequestStatus" AS ENUM ('pending', 'contacted', 'completed', 'cancelled');

-- CreateEnum
CREATE TYPE "SmsSentStatus" AS ENUM ('sent', 'failed');

-- CreateEnum
CREATE TYPE "TemplateEvent" AS ENUM ('new_tenant', 'payment_added', 'online_payment', 'move_out', 'rent_change', 'general');

-- CreateEnum
CREATE TYPE "SettingKey" AS ENUM ('new_tenancy_sms_to_tenant', 'payment_recorded_sms_to_tenant', 'online_payment_sms_to_tenant', 'move_out_sms_to_tenant', 'rent_change_sms_to_tenant');

-- CreateEnum
CREATE TYPE "PlanName" AS ENUM ('Free', 'Basic', 'Premium', 'Enterprise');

-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "emergencyContact" TEXT,
ALTER COLUMN "email" DROP NOT NULL;

-- CreateTable
CREATE TABLE "CallbackRequest" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "message" TEXT,
    "status" "CallbackRequestStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CallbackRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SmsSent" (
    "id" SERIAL NOT NULL,
    "recipientId" INTEGER NOT NULL,
    "message" TEXT NOT NULL,
    "status" "SmsSentStatus" NOT NULL,
    "sentById" TEXT,
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SmsSent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SendingError" (
    "id" SERIAL NOT NULL,
    "clientMessage" TEXT NOT NULL,
    "developerMessage" TEXT NOT NULL,
    "code" INTEGER NOT NULL,
    "smsSentId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SendingError_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SmsTemplate" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "event" "TemplateEvent" NOT NULL DEFAULT 'general',
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SmsTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SmsSetting" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "key" "SettingKey" NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "templateId" INTEGER NOT NULL,
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SmsSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanSubscription" (
    "id" SERIAL NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "planName" "PlanName" NOT NULL,
    "subscriptionTransactionId" INTEGER NOT NULL,

    CONSTRAINT "PlanSubscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubscriptionTransaction" (
    "id" SERIAL NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "transactionDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubscriptionTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SendingError_smsSentId_key" ON "SendingError"("smsSentId");

-- CreateIndex
CREATE UNIQUE INDEX "SmsTemplate_name_organizationId_key" ON "SmsTemplate"("name", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "SmsSetting_title_organizationId_key" ON "SmsSetting"("title", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "SmsSetting_key_organizationId_key" ON "SmsSetting"("key", "organizationId");

-- AddForeignKey
ALTER TABLE "SmsSent" ADD CONSTRAINT "SmsSent_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SmsSent" ADD CONSTRAINT "SmsSent_sentById_fkey" FOREIGN KEY ("sentById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SmsSent" ADD CONSTRAINT "SmsSent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SendingError" ADD CONSTRAINT "SendingError_smsSentId_fkey" FOREIGN KEY ("smsSentId") REFERENCES "SmsSent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SmsTemplate" ADD CONSTRAINT "SmsTemplate_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SmsSetting" ADD CONSTRAINT "SmsSetting_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "SmsTemplate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SmsSetting" ADD CONSTRAINT "SmsSetting_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanSubscription" ADD CONSTRAINT "PlanSubscription_subscriptionTransactionId_fkey" FOREIGN KEY ("subscriptionTransactionId") REFERENCES "SubscriptionTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
