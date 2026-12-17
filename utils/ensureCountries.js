const Country = require('../models/Country');
const Provider = require('../models/Provider');
const User = require('../models/User');
const Plan = require('../models/Plan');
const Service = require('../models/Service');
const Subscription = require('../models/Subscription');
const { COUNTRIES, DEFAULT_COUNTRY } = require('../config/countries');

// Default 3-tier membership plans for countries that do not have plans yet (AU and AE).
const DEFAULT_COUNTRY_PLANS = {
  AU: [
    {
      name: 'Basic',
      description: 'Get started with trusted help for a month.',
      price: 19,
      originalPrice: 29,
      durationDays: 30,
      features: ['Browse all verified providers', 'Contact up to 3 providers', 'Standard support'],
      isPopular: false,
      isActive: true,
      sortOrder: 1,
    },
    {
      name: 'Standard',
      description: 'Our most popular plan for regular household help.',
      price: 49,
      originalPrice: 79,
      durationDays: 90,
      features: ['Browse all verified providers', 'Contact up to 10 providers', 'Priority booking', 'Priority support'],
      isPopular: true,
      isActive: true,
      sortOrder: 2,
    },
    {
      name: 'Premium',
      description: 'Unlimited access for the whole half year.',
      price: 89,
      originalPrice: 149,
      durationDays: 180,
      features: [
        'Browse all verified providers',
        'Unlimited provider contacts',
        'Priority booking',
        'Dedicated support',
        'Free replacement requests',
      ],
      isPopular: false,
      isActive: true,
      sortOrder: 3,
    },
  ],
  AE: [
    {
      name: 'Basic',
      description: 'Get started with trusted help for a month.',
      price: 49,
      originalPrice: 79,
      durationDays: 30,
      features: ['Browse all verified providers', 'Contact up to 3 providers', 'Standard support'],
      isPopular: false,
      isActive: true,
      sortOrder: 1,
    },
    {
      name: 'Standard',
      description: 'Our most popular plan for regular household help.',
      price: 119,
      originalPrice: 179,
      durationDays: 90,
      features: ['Browse all verified providers', 'Contact up to 10 providers', 'Priority booking', 'Priority support'],
      isPopular: true,
      isActive: true,
      sortOrder: 2,
    },
    {
      name: 'Premium',
      description: 'Unlimited access for the whole half year.',
      price: 199,
      originalPrice: 299,
      durationDays: 180,
      features: [
        'Browse all verified providers',
        'Unlimited provider contacts',
        'Priority booking',
        'Dedicated support',
        'Free replacement requests',
      ],
      isPopular: false,
      isActive: true,
      sortOrder: 3,
    },
  ],
};

// Runs once at start-up and is safe to repeat:
//  1. makes sure every supported country exists,
//  2. gives records created before countries existed to the default country (India),
//  3. seeds 3 default plans for Australia (AU) and UAE (AE) if fewer than 3 plans exist,
//  4. backfills Subscription.country from the customer's/plan's country,
//  5. swaps the old "service key/name unique everywhere" indexes for "unique within a country".
const ensureCountries = async () => {
  for (const country of COUNTRIES) {
    await Country.updateOne({ code: country.code }, { $setOnInsert: country }, { upsert: true });
  }

  for (const Model of [Provider, User, Plan, Service]) {
    await Model.updateMany({ $or: [{ country: { $exists: false } }, { country: null }, { country: '' }] }, { $set: { country: DEFAULT_COUNTRY } });
  }

  // Remove the leftover placeholder test plan in AU if present, then seed default plans where missing.
  await Plan.deleteMany({ country: 'AU', name: 'Standar', description: 'Testing' });
  for (const [countryCode, plans] of Object.entries(DEFAULT_COUNTRY_PLANS)) {
    const existingCount = await Plan.countDocuments({ country: countryCode });
    if (existingCount < 3) {
      for (const plan of plans) {
        await Plan.updateOne(
          { country: countryCode, name: plan.name },
          { $setOnInsert: { ...plan, country: countryCode } },
          { upsert: true }
        );
      }
    }
  }

  const missingSubs = await Subscription.find({ $or: [{ country: { $exists: false } }, { country: null }, { country: '' }] })
    .populate('user', 'country')
    .populate('plan', 'country')
    .select('_id user plan')
    .lean();
  if (missingSubs.length > 0) {
    await Subscription.bulkWrite(
      missingSubs.map((sub) => ({
        updateOne: {
          filter: { _id: sub._id },
          update: { $set: { country: sub.plan?.country || sub.user?.country || DEFAULT_COUNTRY } },
        },
      }))
    );
  }

  try {
    const indexes = await Service.collection.indexes();
    for (const index of indexes) {
      const onlyKey = index.unique && Object.keys(index.key).length === 1;
      if (onlyKey && (index.key.key === 1 || index.key.name === 1)) {
        await Service.collection.dropIndex(index.name);
      }
    }
    await Service.syncIndexes();
  } catch (error) {
    console.error('Service index update skipped:', error.message);
  }
};

module.exports = ensureCountries;
