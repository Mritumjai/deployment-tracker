const { z } = require('zod');

const deploymentFields = {
  service: z.string().trim().min(1).max(120),
  environment: z.enum(['dev', 'staging', 'production']),
  version: z.string().trim().min(1).max(100),
  status: z.enum(['success', 'failed', 'rolled_back', 'in_progress']),
  notes: z.string().max(500).optional(),
  deployedAt: z.coerce.date().optional(),
};

const createDeploymentSchema = z.object(deploymentFields);
const updateDeploymentSchema = createDeploymentSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'At least one field is required');

module.exports = { createDeploymentSchema, updateDeploymentSchema };
