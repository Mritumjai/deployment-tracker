const mongoose = require('mongoose');

const deploymentSchema = new mongoose.Schema(
  {
    service: { type: String, required: true, trim: true },
    environment: { type: String, required: true, enum: ['dev', 'staging', 'production'] },
    version: { type: String, required: true, trim: true },
    status: { type: String, required: true, enum: ['success', 'failed', 'rolled_back', 'in_progress'] },
    notes: { type: String, maxlength: 500, default: '' },
    deployedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    deployedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

deploymentSchema.index({ service: 1, environment: 1, deployedAt: -1 });

module.exports = mongoose.model('Deployment', deploymentSchema);