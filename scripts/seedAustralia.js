require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Service = require('../models/Service');
const Provider = require('../models/Provider');

async function main() {
  await connectDB();
  const [services, providers] = await Promise.all([
    Service.find({ country: 'AU' }).select('key name isActive').lean(),
    Provider.find({ country: 'AU', applicationStatus: 'approved', profileComplete: true })
      .select('fullName city state categoryIds duration workingHours')
      .lean(),
  ]);
  console.log('AU services:', services);
  console.log('AU approved providers:', providers);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
