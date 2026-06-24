/**
 * Seed script — creates sample data for development and E2E testing.
 * Run with:  npm run seed
 *
 * Creates:
 *  - 1 Company: "Galaxy Arcade"
 *  - 2 Branches: Downtown + Mall
 *  - 1 Super Admin user
 *  - 1 Branch Manager (Downtown)
 *  - 1 Staff user (Mall)
 *  - 5 Members
 *  - Sample products (snacks + drinks)
 */

import { connectDB, disconnectDB } from '../config/db';
import { Company } from '../models/Company';
import { Branch } from '../models/Branch';
import { User } from '../models/User';
import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 12;

async function seed() {
  await connectDB();
  console.log('\n[Seed] Clearing existing data...');
  await Promise.all([
    Company.deleteMany({}),
    Branch.deleteMany({}),
    User.deleteMany({}),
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
  const [branchDowntown, branchMall] = await Promise.all([
    Branch.create({
      companyId: company._id,
      name: 'Downtown',
      address: '123 Main St, New York, NY 10001',
      phone: '+1-555-0100',
      timezone: 'America/New_York',
    }),
    Branch.create({
      companyId: company._id,
      name: 'Mall',
      address: '456 Commerce Blvd, New York, NY 10002',
      phone: '+1-555-0200',
      timezone: 'America/New_York',
    }),
  ]);
  console.log(`[Seed] Branch 1: ${branchDowntown.name} (${branchDowntown._id})`);
  console.log(`[Seed] Branch 2: ${branchMall.name} (${branchMall._id})`);

  // ── Users ─────────────────────────────────────────────────────────────────────
  const hash = (p: string) => bcrypt.hash(p, BCRYPT_ROUNDS);

  const [superAdmin, managerDowntown, staffMall] = await Promise.all([
    User.create({
      companyId: company._id,
      name: 'Super Admin',
      email: 'admin@galaxyarcade.com',
      passwordHash: await hash('Admin1234!'),
      role: 'super_admin',
    }),
    User.create({
      companyId: company._id,
      branchId: branchDowntown._id,
      name: 'Alex Manager',
      email: 'alex@galaxyarcade.com',
      passwordHash: await hash('Manager1234!'),
      role: 'branch_manager',
    }),
    User.create({
      companyId: company._id,
      branchId: branchMall._id,
      name: 'Sam Staff',
      email: 'sam@galaxyarcade.com',
      passwordHash: await hash('Staff1234!'),
      role: 'staff',
    }),
  ]);

  console.log(`\n[Seed] Users created:`);
  console.log(`  Super Admin:     ${superAdmin.email}  / Admin1234!`);
  console.log(`  Branch Manager:  ${managerDowntown.email} / Manager1234!  (Downtown)`);
  console.log(`  Staff:           ${staffMall.email}    / Staff1234!  (Mall)`);

  console.log('\n[Seed] ✅ Done. Disconnect...\n');
  await disconnectDB();
}

seed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
