const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const {
  listDeployments,
  getDeployment,
  createDeployment,
  updateDeployment,
  deleteDeployment,
} = require('../controllers/deploymentController');
const {
  createDeploymentSchema,
  updateDeploymentSchema,
} = require('../validators/deploymentValidators');

const router = express.Router();

router.use(authenticate);
router.get('/', asyncHandler(listDeployments));
router.post('/', validate(createDeploymentSchema), asyncHandler(createDeployment));
router.get('/:id', asyncHandler(getDeployment));
router.patch('/:id', validate(updateDeploymentSchema), asyncHandler(updateDeployment));
router.delete('/:id', asyncHandler(deleteDeployment));

module.exports = router;
