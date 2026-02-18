import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

async function migrate() {
  await mongoose.connect(process.env.MONGODB_URI!);
  console.log('Connected to MongoDB');

  const admin = await User.findOne({ username: 'admin' });
  if (!admin) {
    console.error('No "admin" user found. Create one first.');
    process.exit(1);
  }

  const db = mongoose.connection.db!;
  const filter = { userId: { $exists: false } };
  const update = { $set: { userId: admin._id } };

  const templates = await db.collection('formtemplates').updateMany(filter, update);
  console.log(`formtemplates: ${templates.modifiedCount} updated`);

  const loans = await db.collection('loansubmissions').updateMany(filter, update);
  console.log(`loansubmissions: ${loans.modifiedCount} updated`);

  const widgets = await db.collection('widgetconfigs').updateMany(filter, update);
  console.log(`widgetconfigs: ${widgets.modifiedCount} updated`);

  // Drop the old unique index on dashboardId alone (now it's a compound index with userId)
  try {
    await db.collection('widgetconfigs').dropIndex('dashboardId_1');
    console.log('Dropped old dashboardId_1 unique index');
  } catch {
    // Index may not exist, that's fine
  }

  await mongoose.disconnect();
  console.log('Done');
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
