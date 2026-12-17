const Deployment = require('../models/Deployment');

async function listDeployments(req, res) {
  const deployments = await Deployment.find().sort({ deployedAt: -1 });
  return res.json({ deployments });
}

async function getDeployment(req, res) {
  const deployment = await Deployment.findById(req.params.id);
  if (!deployment) {
    return res.status(404).json({ message: 'Deployment not found' });
  }
  return res.json({ deployment });
}

async function createDeployment(req, res) {
  const deployment = await Deployment.create({
    ...req.body,
    deployedBy: req.userId,
  });
  return res.status(201).json({ deployment });
}

async function updateDeployment(req, res) {
  const deployment = await Deployment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!deployment) {
    return res.status(404).json({ message: 'Deployment not found' });
  }
  return res.json({ deployment });
}

async function deleteDeployment(req, res) {
  const deployment = await Deployment.findByIdAndDelete(req.params.id);
  if (!deployment) {
    return res.status(404).json({ message: 'Deployment not found' });
  }
  return res.status(204).end();
}

module.exports = {
  listDeployments,
  getDeployment,
  createDeployment,
  updateDeployment,
  deleteDeployment,
};
