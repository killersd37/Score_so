import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    const bank = await prisma.partner.create({
        data: { name: 'SGB CI', type: 'Bank' }
    });

    const mfi = await prisma.partner.create({
        data: { name: 'ADVANS CI', type: 'MFI' }
    });

    const hashedPassword = await bcrypt.hash('password123', 10);

    await prisma.user.create({
        data: {
            phoneNumber: '+22500000000',
            password: hashedPassword,
            role: 'ADMIN',
            fullName: 'Super Admin'
        }
    });

    const testUser = await prisma.user.create({
        data: {
            phoneNumber: '+22507000000',
            password: hashedPassword,
            role: 'USER',
            fullName: 'Test User',
            isVerified: true
        }
    });

    console.log('Seed data created successfully');
    console.log('Test user: +22507000000 / password123');
    console.log('Admin user: +22500000000 / password123');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
