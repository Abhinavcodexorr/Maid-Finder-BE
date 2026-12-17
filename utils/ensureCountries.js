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

// Default 3 services and 3 approved providers for Australia (AU) when none exist yet.
const DEFAULT_AUSTRALIA_SERVICES = [
  {
    country: 'AU',
    key: 'cat-house-maids',
    name: 'House Maids',
    description: 'Trusted daily housekeeping, deep cleaning, dishes, and laundry help.',
    icon: 'sparkles',
    isActive: true,
    subCategories: [
      { key: 'sub-regular-cleaning', name: 'Regular Cleaning', isActive: true },
      { key: 'sub-deep-cleaning', name: 'Deep Cleaning', isActive: true },
      { key: 'sub-laundry-ironing', name: 'Laundry & Ironing', isActive: true },
    ],
  },
  {
    country: 'AU',
    key: 'cat-cook-personal-chef',
    name: 'Cook & Personal Chef',
    description: 'Home-style daily meals, weekly meal prep, and dietary cooking.',
    icon: 'chef-hat',
    isActive: true,
    subCategories: [
      { key: 'sub-daily-meals', name: 'Daily Meals', isActive: true },
      { key: 'sub-meal-prep', name: 'Weekly Meal Prep', isActive: true },
    ],
  },
  {
    country: 'AU',
    key: 'cat-babysitter',
    name: 'Babysitter',
    description: 'Experienced, caring childcare for infants, toddlers, and after-school care.',
    icon: 'baby',
    isActive: true,
    subCategories: [
      { key: 'sub-toddler-care', name: 'Toddler Care', isActive: true },
      { key: 'sub-after-school', name: 'After-School Care', isActive: true },
    ],
  },
];

const DEFAULT_AUSTRALIA_PROVIDERS = [
  {
    country: 'AU',
    countryCode: '+61',
    mobileNumber: '412000101',
    whatsappNumber: '412000101',
    email: 'sarah.mitchell.au@helpzone.example',
    firstName: 'Sarah',
    lastName: 'Mitchell',
    fullName: 'Sarah Mitchell',
    gender: 'Female',
    nationality: 'Australian',
    categoryIds: ['cat-house-maids'],
    subCategoryIds: ['sub-regular-cleaning', 'sub-deep-cleaning'],
    city: 'Sydney',
    state: 'New South Wales',
    area: 'Parramatta',
    pincode: '2150',
    location: { type: 'Point', coordinates: [151.0011, -33.815] },
    serviceRadiusKm: 25,
    duration: 'Part-time',
    workingHours: '2-4 hours',
    hourlyRate: 35,
    monthlySalary: 1400,
    stayPreference: ['live_out'],
    experienceYears: 5,
    age: 29,
    languages: ['English'],
    skills: ['Regular Cleaning', 'Deep Cleaning', 'Laundry & Ironing'],
    education: 'Diploma / ITI',
    bio: 'Reliable residential cleaner based in Parramatta with 5 years of experience in apartments and family homes.',
    profileComplete: true,
    applicationStatus: 'approved',
    isActive: true,
  },
  {
    country: 'AU',
    countryCode: '+61',
    mobileNumber: '412000102',
    whatsappNumber: '412000102',
    email: 'chloe.bennett.au@helpzone.example',
    firstName: 'Chloe',
    lastName: 'Bennett',
    fullName: 'Chloe Bennett',
    gender: 'Female',
    nationality: 'Australian',
    categoryIds: ['cat-cook-personal-chef'],
    subCategoryIds: ['sub-daily-meals', 'sub-meal-prep'],
    city: 'Melbourne',
    state: 'Victoria',
    area: 'Southbank',
    pincode: '3006',
    location: { type: 'Point', coordinates: [144.9631, -37.8226] },
    serviceRadiusKm: 25,
    duration: 'Hourly',
    workingHours: '2-4 hours',
    hourlyRate: 45,
    monthlySalary: 2200,
    stayPreference: ['live_out'],
    experienceYears: 7,
    age: 34,
    languages: ['English'],
    skills: ['Daily Meals', 'Weekly Meal Prep', 'Dietary Cooking'],
    education: 'Graduate',
    bio: 'Home cook and meal-prep specialist in Melbourne preparing fresh, healthy family meals and dietary menus.',
    profileComplete: true,
    applicationStatus: 'approved',
    isActive: true,
  },
  {
    country: 'AU',
    countryCode: '+61',
    mobileNumber: '412000103',
    whatsappNumber: '412000103',
    email: 'priya.nair.au@helpzone.example',
    firstName: 'Priya',
    lastName: 'Nair',
    fullName: 'Priya Nair',
    gender: 'Female',
    nationality: 'Australian',
    categoryIds: ['cat-babysitter', 'cat-house-maids'],
    subCategoryIds: ['sub-toddler-care', 'sub-after-school'],
    city: 'Brisbane',
    state: 'Queensland',
    area: 'South Brisbane',
    pincode: '4101',
    location: { type: 'Point', coordinates: [153.0189, -27.4793] },
    serviceRadiusKm: 30,
    duration: 'Full-day',
    workingHours: '8-10 hours',
    monthlySalary: 3200,
    stayPreference: ['live_in', 'live_out'],
    experienceYears: 6,
    age: 31,
    languages: ['English', 'Hindi'],
    skills: ['Toddler Care', 'After-School Care', 'Light Housekeeping'],
    education: 'Graduate',
    bio: 'Warm and experienced babysitter in Brisbane supporting families with toddler routines and after-school care.',
    profileComplete: true,
    applicationStatus: 'approved',
    isActive: true,
  },
];

// Runs once at start-up and is safe to repeat:
//  1. makes sure every supported country exists,
//  2. gives records created before countries existed to the default country (India),
//  3. seeds 3 default plans for Australia (AU) and UAE (AE) if fewer than 3 plans exist,
//  4. seeds 3 default services & 3 approved providers for Australia (AU) if none exist yet,
//  5. backfills Subscription.country from the customer's/plan's country,
//  6. swaps the old "service key/name unique everywhere" indexes for "unique within a country".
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

  // Seed 3 services for Australia (AU) if none exist yet (after service indexes are updated).
  const auServiceCount = await Service.countDocuments({ country: 'AU' });
  if (auServiceCount === 0) {
    for (const svc of DEFAULT_AUSTRALIA_SERVICES) {
      const exists = await Service.findOne({ country: 'AU', key: svc.key }).select('_id').lean();
      if (!exists) await Service.create(svc);
    }
  }

  // Seed 3 approved providers for Australia (AU) if none are approved yet.
  const auApprovedProviders = await Provider.countDocuments({
    country: 'AU',
    applicationStatus: 'approved',
    profileComplete: true,
    isActive: { $ne: false },
  });
  if (auApprovedProviders === 0) {
    for (const prov of DEFAULT_AUSTRALIA_PROVIDERS) {
      const exists = await Provider.findOne({
        $or: [{ mobileNumberDigits: prov.mobileNumber }, { email: prov.email }],
      })
        .select('_id')
        .lean();
      if (!exists) await Provider.create(prov);
    }
  }
};

module.exports = ensureCountries;
