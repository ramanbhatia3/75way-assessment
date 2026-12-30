require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Table = require('./models/Table');
const User = require('./models/User');

const tables = [
  { number: 1, capacity: 2 },
  { number: 2, capacity: 2 },
  { number: 3, capacity: 4 },
  { number: 4, capacity: 4 },
  { number: 5, capacity: 4 },
  { number: 6, capacity: 6 },
  { number: 7, capacity: 6 },
  { number: 8, capacity: 8 },
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Error: MONGODB_URI is not defined in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    await Table.deleteMany({});
    const inserted = await Table.insertMany(tables);
    console.log(`Seeded ${inserted.length} tables successfully.`);

    const hostEmail = (process.env.HOST_EMAIL || 'host@restaurant.com').trim().toLowerCase();
    const hostPassword = process.env.HOST_PASSWORD;
    if (!hostPassword) {
      console.warn('Warning: HOST_PASSWORD not set in .env; skipping host user seed.');
    } else {
      const passwordHash = await bcrypt.hash(hostPassword, 10);
      await User.findOneAndUpdate(
        { email: hostEmail },
        { email: hostEmail, passwordHash, role: 'host' },
        { upsert: true, new: true }
      );
      console.log(`Seeded host user: ${hostEmail}`);
    }
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
