/**
 * Seeds mock data for the user guide screenshots.
 * Run: npx tsx scripts/seed-guide-data.ts
 *
 * Creates:
 * - guideuser (password: guide123)
 * - Home Loan system template (auto-created on first login)
 * - 3 loan submissions: SBI Home Loan, HDFC Car Loan, ICICI Personal Loan
 *
 * Safe to re-run — cleans up existing guideuser data before seeding.
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('MONGODB_URI not set in .env');
  process.exit(1);
}

const USERNAME = 'guideuser';
const PASSWORD = 'guide123';

async function seed() {
  await mongoose.connect(MONGODB_URI!);
  const db = mongoose.connection.db!;

  // Clean up existing guideuser data
  const existing = await db.collection('users').findOne({ username: USERNAME });
  if (existing) {
    const userId = existing._id;
    console.log(`Cleaning up existing guideuser (${userId})...`);
    await db.collection('loansubmissions').deleteMany({ userId });
    await db.collection('widgetconfigs').deleteMany({ userId });
    await db.collection('formtemplates').deleteMany({ userId });
    await db.collection('users').deleteOne({ _id: userId });
    console.log('Cleaned up.');
  }

  // Create user
  const hash = bcrypt.hashSync(PASSWORD, 10);
  const userResult = await db.collection('users').insertOne({
    username: USERNAME,
    password: hash,
    createdAt: Date.now(),
  });
  const userId = userResult.insertedId;
  console.log(`Created user: ${USERNAME} (${userId})`);

  // Create system template (same as defaultTemplates.ts)
  const templateResult = await db.collection('formtemplates').insertOne({
    userId,
    name: 'Home Loan',
    description: 'Standard home loan template with EMI calculation support',
    fields: [
      { fieldName: 'Description', fieldKey: 'description', fieldType: 'text', defaultValue: null, options: [], required: false, order: 0 },
      { fieldName: 'Label', fieldKey: 'label', fieldType: 'text', defaultValue: null, options: [], required: false, order: 1 },
      { fieldName: 'Principal OS', fieldKey: 'principal_os', fieldType: 'currency', defaultValue: null, options: [], required: true, order: 2 },
      { fieldName: 'ROI', fieldKey: 'roi', fieldType: 'number', defaultValue: null, options: [], required: true, order: 3 },
      { fieldName: 'EMI', fieldKey: 'emi', fieldType: 'currency', defaultValue: null, options: [], required: true, order: 4 },
      { fieldName: 'Unpaid Installments', fieldKey: 'unpaid_installments', fieldType: 'number', defaultValue: null, options: [], required: true, order: 5 },
      { fieldName: 'Loan End Date', fieldKey: 'loan_end_date', fieldType: 'date', defaultValue: null, options: [], required: false, order: 6 },
      { fieldName: 'Last EMI', fieldKey: 'last_emi', fieldType: 'currency', defaultValue: null, options: [], required: false, order: 7 },
      { fieldName: 'Color', fieldKey: 'color', fieldType: 'color', defaultValue: '#e65100', options: [], required: false, order: 8 },
    ],
    cardFields: ['principal_os', 'roi', 'emi'],
    emiMappings: {
      principalOutstanding: 'principal_os',
      interestRate: 'roi',
      unpaidInstallments: 'unpaid_installments',
      emi: 'emi',
      color: 'color',
      label: 'label',
    },
    isSystem: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
  const templateId = templateResult.insertedId;
  console.log(`Created template: Home Loan (${templateId})`);

  // Create 3 loan submissions
  const loans = [
    {
      name: 'SBI Home Loan',
      values: {
        description: 'Primary residence loan from SBI',
        label: 'SBI Home',
        principal_os: 2500000,
        roi: 8.5,
        emi: 38584,
        unpaid_installments: 84,
        loan_end_date: '2033-03-01',
        last_emi: 38200,
        color: '#e65100',
      },
    },
    {
      name: 'HDFC Car Loan',
      values: {
        description: 'Car loan from HDFC Bank',
        label: 'HDFC Car',
        principal_os: 1200000,
        roi: 9.25,
        emi: 25100,
        unpaid_installments: 60,
        loan_end_date: '2031-06-15',
        last_emi: 24800,
        color: '#d32f2f',
      },
    },
    {
      name: 'ICICI Personal Loan',
      values: {
        description: 'Personal loan from ICICI',
        label: 'ICICI Personal',
        principal_os: 800000,
        roi: 11,
        emi: 17460,
        unpaid_installments: 60,
        loan_end_date: '2031-03-10',
        last_emi: 17200,
        color: '#1565c0',
      },
    },
  ];

  for (const loan of loans) {
    const result = await db.collection('loansubmissions').insertOne({
      userId,
      templateId,
      name: loan.name,
      values: loan.values,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    console.log(`Created loan: ${loan.name} (${result.insertedId})`);
  }

  console.log('\nDone! Login with:');
  console.log(`  Username: ${USERNAME}`);
  console.log(`  Password: ${PASSWORD}`);

  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
