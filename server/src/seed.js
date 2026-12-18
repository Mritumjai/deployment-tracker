require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDatabase } = require('./config/db');
const Deployment = require('./models/Deployment');
const User = require('./models/User');

const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = 'Demo@1234';
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const SERVICES = ['payments-api', 'auth-service', 'web-frontend'];
const ENVIRONMENTS = ['dev', 'staging', 'production'];
const STATUSES = ['success', 'success', 'failed', 'rolled_back', 'in_progress'];
const VERSIONS = [
  'v1.0.0', 'v1.0.1', 'v1.1.0', 'v1.1.2', 'v1.2.0', 'v1.2.3',
  'v1.3.0', 'v1.4.0', 'v1.5.0', 'v1.6.1', 'v1.7.0', 'v1.8.2',
  'v1.9.0', 'v2.0.0', 'v2.0.1', 'v2.0.3', 'v2.1.0', 'v2.1.1',
  'v2.1.4', 'v2.2.0', 'v2.2.1', 'v2.2.4', 'v2.3.0', 'v2.3.1',
];
const NOTES = [
  'Routine release',
  'Dependency updates',
  'Performance improvements',
  'Bug fixes',
  'Feature rollout',
  'Configuration update',
];

function buildDeployments(userId, now = new Date()) {
  return Array.from({ length: 30 }, (_, index) => ({
    service: SERVICES[index % SERVICES.length],
    environment: ENVIRONMENTS[Math.floor(index / SERVICES.length) % ENVIRONMENTS.length],
    version: VERSIONS[index % VERSIONS.length],
    status: STATUSES[index % STATUSES.length],
    notes: NOTES[index % NOTES.length],
    deployedBy: userId,
    deployedAt: new Date(now.getTime() - (29 - index) * DAY_IN_MS),
  }));
}

async function seed() {
  if (!['development', 'test'].includes(process.env.NODE_ENV)) {
    throw new Error('Demo seeding is only allowed in development or test environments');
  }

  try {
    await connectDatabase();

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
    const user = await User.findOneAndUpdate(
      { email: DEMO_EMAIL },
      { $set: { name: 'Demo User', passwordHash } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );

    await Deployment.deleteMany({ deployedBy: user._id });
    const inserted = await Deployment.insertMany(buildDeployments(user._id));
    const counts = inserted.reduce((summary, deployment) => {
      summary[deployment.status] += 1;
      return summary;
    }, { success: 0, failed: 0, rolled_back: 0, in_progress: 0 });

    console.log(`Seeded ${inserted.length} deployments for ${DEMO_EMAIL}:`);
    for (const [status, count] of Object.entries(counts)) {
      console.log(`  ${status}: ${count}`);
    }
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

if (require.main === module) {
  seed().catch((error) => {
    console.error('Unable to seed deployments:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { buildDeployments };
