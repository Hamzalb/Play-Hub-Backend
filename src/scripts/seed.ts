/**
 * Seed script — creates sample data for development and E2E testing.
 * Run with:  npm run seed
 *
 * Creates:
 *  - 1 Company: "Galaxy Arcade"
 *  - 2 Branches: Downtown + Mall
 *  - 3 Staff users (super admin, branch manager, cashier)
 *  - 5 Members
 *  - 3 Zones per branch (Console, PC, VR)
 *  - 6 Products (snacks + drinks)
 *  - 2 Pricing rules (Weekend peak, Late-night)
 *  - 1 Subscription plan (Pro Member)
 */

import { connectDB, disconnectDB } from '../config/db';
import { Company } from '../models/Company';
import { Branch } from '../models/Branch';
import { User } from '../models/User';
import { Member } from '../models/Member';
import { Zone } from '../models/Zone';
import { Product } from '../models/Product';
import { PricingRule } from '../models/PricingRule';
import { SubscriptionPlan } from '../models/SubscriptionPlan';
import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 12;
const hash = (p: string) => bcrypt.hash(p, BCRYPT_ROUNDS);

async function seed() {
  await connectDB();
  console.log('\n[Seed] Clearing existing data...');
  await Promise.all([
    Company.deleteMany({}),
    Branch.deleteMany({}),
    User.deleteMany({}),
    Member.deleteMany({}),
    Zone.deleteMany({}),
    Product.deleteMany({}),
    PricingRule.deleteMany({}),
    SubscriptionPlan.deleteMany({}),
  ]);

  // ── Company ──────────────────────────────────────────────────────────────────
  const company = await Company.create({
    name: 'Galaxy Arcade',
    slug: 'galaxy-arcade',
    currency: 'USD',
    timezone: 'America/New_York',
  });
  console.log(`[Seed] Company: ${company.name} (${company._id})`);

  // ── Branches ─────────────────────────────────────────────────────────────────
  const [branchDT, branchMall] = await Promise.all([
    Branch.create({ companyId: company._id, name: 'Downtown',  address: '123 Main St, New York', phone: '+1-555-0100', timezone: 'America/New_York' }),
    Branch.create({ companyId: company._id, name: 'Mall',      address: '456 Commerce Blvd, NY',  phone: '+1-555-0200', timezone: 'America/New_York' }),
  ]);
  console.log(`[Seed] Branches: ${branchDT.name}, ${branchMall.name}`);

  // ── Users ─────────────────────────────────────────────────────────────────────
  const [superAdmin, managerDT, staffMall] = await Promise.all([
    User.create({ companyId: company._id, name: 'Super Admin',   email: 'admin@galaxyarcade.com', passwordHash: await hash('Admin1234!'),   role: 'super_admin' }),
    User.create({ companyId: company._id, branchId: branchDT._id,   name: 'Alex Manager', email: 'alex@galaxyarcade.com', passwordHash: await hash('Manager1234!'), role: 'branch_manager' }),
    User.create({ companyId: company._id, branchId: branchMall._id, name: 'Sam Staff',    email: 'sam@galaxyarcade.com',  passwordHash: await hash('Staff1234!'),   role: 'staff' }),
  ]);
  console.log(`\n[Seed] Staff users:`);
  console.log(`  Super Admin:     ${superAdmin.email}  / Admin1234!`);
  console.log(`  Branch Manager:  ${managerDT.email} / Manager1234!  (${branchDT.name})`);
  console.log(`  Staff:           ${staffMall.email}    / Staff1234!  (${branchMall.name})`);

  // ── Members ───────────────────────────────────────────────────────────────────
  const memberData = [
    { name: 'Alice Chen',    email: 'alice@example.com',    phone: '+1-555-1001', loyaltyPoints: 320, totalSpend: 164.00 },
    { name: 'Bob Martinez',  email: 'bob@example.com',      phone: '+1-555-1002', loyaltyPoints: 85,  totalSpend: 42.50 },
    { name: 'Carol Davis',   email: 'carol@example.com',    phone: '+1-555-1003', loyaltyPoints: 510, totalSpend: 255.00 },
    { name: 'Dan Wilson',    email: 'dan@example.com',      phone: '+1-555-1004', loyaltyPoints: 0,   totalSpend: 0 },
    { name: 'Emma Johnson',  email: 'emma@example.com',     phone: '+1-555-1005', loyaltyPoints: 175, totalSpend: 87.50 },
  ];
  await Promise.all(memberData.map((m) => Member.create({ companyId: company._id, ...m })));
  console.log(`\n[Seed] Members: ${memberData.length} created`);

  // ── Zones ─────────────────────────────────────────────────────────────────────
  const zoneTypes: Array<{ name: string; type: string; capacity: number; pricePerHour: number }> = [
    { name: 'Console Zone',  type: 'console', capacity: 10, pricePerHour: 8  },
    { name: 'PC Zone',       type: 'pc',      capacity: 16, pricePerHour: 6  },
    { name: 'VR Zone',       type: 'vr',      capacity: 4,  pricePerHour: 15 },
  ];
  for (const branch of [branchDT, branchMall]) {
    for (const z of zoneTypes) {
      await Zone.create({ branchId: branch._id, companyId: company._id, ...z });
    }
  }
  console.log(`[Seed] Zones: ${zoneTypes.length * 2} created (${zoneTypes.length} per branch)`);

  // ── Products ──────────────────────────────────────────────────────────────────
  const products = [
    { name: 'Cola 330ml',     category: 'drink',  price: 2.50, costPrice: 0.80, stock: 48, reorderThreshold: 12 },
    { name: 'Energy Drink',   category: 'drink',  price: 3.50, costPrice: 1.20, stock: 24, reorderThreshold: 6  },
    { name: 'Water 500ml',    category: 'drink',  price: 1.50, costPrice: 0.30, stock: 60, reorderThreshold: 15 },
    { name: 'Chips (large)',  category: 'snack',  price: 3.00, costPrice: 0.90, stock: 30, reorderThreshold: 8  },
    { name: 'Chocolate Bar',  category: 'snack',  price: 2.00, costPrice: 0.60, stock: 40, reorderThreshold: 10 },
    { name: 'PlayHub T-Shirt', category: 'merchandise', price: 25.00, costPrice: 8.00, stock: 15, reorderThreshold: 3 },
  ];
  for (const branch of [branchDT, branchMall]) {
    for (const p of products) {
      await Product.create({ branchId: branch._id, companyId: company._id, ...p });
    }
  }
  console.log(`[Seed] Products: ${products.length * 2} created (${products.length} per branch)`);

  // ── Pricing rules ─────────────────────────────────────────────────────────────
  for (const branch of [branchDT, branchMall]) {
    await Promise.all([
      PricingRule.create({
        branchId: branch._id, companyId: company._id,
        name: 'Weekend Peak', multiplier: 1.5,
        daysOfWeek: [0, 6], timeWindows: [], priority: 10, isActive: true,
      }),
      PricingRule.create({
        branchId: branch._id, companyId: company._id,
        name: 'Late Night', multiplier: 0.8,
        daysOfWeek: [], timeWindows: [{ startHour: 22, startMinute: 0, endHour: 2, endMinute: 0 }],
        priority: 5, isActive: true,
      }),
    ]);
  }
  console.log(`[Seed] Pricing rules: 2 per branch`);

  // ── Subscription plans ────────────────────────────────────────────────────────
  await Promise.all([
    SubscriptionPlan.create({
      companyId: company._id,
      name: 'Starter',
      price: 0,
      billingPeriodDays: 30,
      features: ['Access to all zones', 'Booking via counter', 'Basic loyalty points', 'Email receipts'],
      loyaltyMultiplier: 1,
      isActive: true,
    }),
    SubscriptionPlan.create({
      companyId: company._id,
      name: 'Pro Member',
      price: 29.99,
      billingPeriodDays: 30,
      features: ['Online booking portal', '2× loyalty points', 'Priority zone access', '10% session discount', 'Subscription auto-renew'],
      loyaltyMultiplier: 2,
      isActive: true,
    }),
    SubscriptionPlan.create({
      companyId: company._id,
      name: 'VIP',
      price: 59.99,
      billingPeriodDays: 30,
      features: ['All Pro features', '3× loyalty points', 'Exclusive VIP lounge', 'Free monthly session', 'Dedicated support line'],
      loyaltyMultiplier: 3,
      isActive: true,
    }),
  ]);
  console.log(`[Seed] Subscription plans: Starter (free), Pro Member ($29.99), VIP ($59.99)`);

  console.log('\n[Seed] ✅ Complete!\n');
  await disconnectDB();
}

seed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
