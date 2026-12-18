import { useState } from 'react';

const EMPTY_FORM = {
  service: '',
  environment: 'dev',
  version: '',
  status: 'success',
  notes: '',
  deployedAt: '',
};

function toLocalDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function getInitialValues(deployment) {
  return deployment
    ? {
      service: deployment.service || '',
      environment: deployment.environment || 'dev',
      version: deployment.version || '',
      status: deployment.status || 'success',
      notes: deployment.notes || '',
      deployedAt: toLocalDateTime(deployment.deployedAt),
    }
    : EMPTY_FORM;
}

export default function DeploymentForm({ deployment, onSubmit, onCancel, saving, error }) {
  const [values, setValues] = useState(() => getInitialValues(deployment));
  const [validationError, setValidationError] = useState('');
  const isEditing = Boolean(deployment);

  const update = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const service = values.service.trim();
    const version = values.version.trim();
    const notes = values.notes.trim();

    if (!service || service.length > 120) {
      setValidationError('Service is required and must be 120 characters or fewer.');
      return;
    }
    if (!version || version.length > 100) {
      setValidationError('Version is required and must be 100 characters or fewer.');
      return;
    }
    if (notes.length > 500) {
      setValidationError('Notes must be 500 characters or fewer.');
      return;
    }

    setValidationError('');
    onSubmit({
      service,
      environment: values.environment,
      version,
      status: values.status,
      notes,
      ...(values.deployedAt ? { deployedAt: new Date(values.deployedAt).toISOString() } : {}),
    });
  };

  return (
    <form className="deployment-form" onSubmit={handleSubmit}>
      <label htmlFor="deployment-service">Service</label>
      <input
        id="deployment-service"
        name="service"
        value={values.service}
        onChange={update}
        required
        maxLength={120}
        autoFocus
      />
      <label htmlFor="deployment-environment">Environment</label>
      <select id="deployment-environment" name="environment" value={values.environment} onChange={update}>
        <option value="dev">dev</option>
        <option value="staging">staging</option>
        <option value="production">production</option>
      </select>
      <label htmlFor="deployment-version">Version</label>
      <input
        id="deployment-version"
        name="version"
        value={values.version}
        onChange={update}
        required
        maxLength={100}
      />
      <label htmlFor="deployment-status">Status</label>
      <select id="deployment-status" name="status" value={values.status} onChange={update}>
        <option value="success">success</option>
        <option value="failed">failed</option>
        <option value="rolled_back">rolled back</option>
        <option value="in_progress">in progress</option>
      </select>
      <label htmlFor="deployment-deployed-at">Deployed at</label>
      <input
        id="deployment-deployed-at"
        name="deployedAt"
        type="datetime-local"
        value={values.deployedAt}
        onChange={update}
      />
      <label htmlFor="deployment-notes">Notes</label>
      <textarea
        id="deployment-notes"
        name="notes"
        value={values.notes}
        onChange={update}
        maxLength={500}
        rows={3}
      />
      {(validationError || error) && (
        <p className="form-error" role="alert">{validationError || error}</p>
      )}
      <div className="deployment-form-actions">
        <button className="button button-quiet" type="button" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add deployment'}
        </button>
      </div>
    </form>
  );
}
