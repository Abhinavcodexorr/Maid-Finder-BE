require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Plan = require('../models/Plan');

async function main() {
  await connectDB();
  const counts = await Plan.aggregate([
    { $group: { _id: '$country', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  console.log('Plan counts by country:', counts);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
