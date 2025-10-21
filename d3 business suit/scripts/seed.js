import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();
const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding ...');

  // Create admin user
  const adminPassword = process.env.ADMIN_PASSWORD || 'D3Pro@2025';
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@d3production.in' },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || 'admin@d3production.in',
      password: hashedPassword,
      name: 'Admin',
      role: 'admin',
    },
  });
  console.log(`Created admin user: ${admin.email}`);

  // Create a sample client
  const client1 = await prisma.client.create({
    data: {
      name: 'Anjali & Sameer',
      email: 'anjali.sameer@example.com',
      phone: '9876543210',
      address: '123, Wedding Lane, Jaipur, Rajasthan',
    },
  });
  console.log(`Created client: ${client1.name}`);

  // Create a sample project for the client
  const project1 = await prisma.project.create({
    data: {
      name: 'Anjali & Sameer Wedding',
      client: {
        connect: { id: client1.id },
      },
      description: 'Full wedding coverage in Jaipur.',
    },
  });
  console.log(`Created project: ${project1.name}`);

  // Create a sample invoice for the wedding project
  const invoice1 = await prisma.invoice.create({
    data: {
      invoiceNumber: `INV-2025-001`,
      project: {
        connect: { id: project1.id },
      },
      clientName: client1.name,
      clientContact: client1.phone,
      issueDate: new Date(),
      dueDate: new Date(new Date().setDate(new Date().getDate() + 15)),
      subtotal: 150000,
      discount: 10000,
      tax: 25200, // 18% on (150000 - 10000)
      total: 165200,
      amountReceived: 80000,
      status: 'sent',
      terms: 'Additional services, photos, or videos beyond the package will be charged extra. Final edited photos and videos will be delivered within 30 days of the event. Album printing will take 15 extra days. On receiving 80% payment, all raw data will be shared. Client must clear all dues before final delivery. The studio is not responsible for storing data after delivery. Selected work may be used for promotional purposes unless requested otherwise.',
      items: {
        create: [
          {
            serviceName: 'Candid Photography',
            description: 'Full day coverage with 2 photographers',
            quantity: 1,
            unit: 'day',
            rate: 80000,
            amount: 80000,
          },
          {
            serviceName: 'Traditional Videography',
            description: 'Full event coverage and 5-minute highlight reel',
            quantity: 1,
            unit: 'event',
            rate: 70000,
            amount: 70000,
          },
        ],
      },
    },
  });
  console.log(`Created invoice: ${invoice1.invoiceNumber}`);

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
