import { useCallback, useEffect, useMemo, useState } from 'react';
import DeploymentFilters from '../components/deployments/DeploymentFilters';
import DeploymentForm from '../components/deployments/DeploymentForm';
import DeploymentTable from '../components/deployments/DeploymentTable';
import api from '../api/client';
import '../deployments.css';

const EMPTY_FILTERS = { service: '', environment: '', status: '' };

function getErrorMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

export default function Deployments() {
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [formDeployment, setFormDeployment] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadDeployments = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const { data } = await api.get('/deployments');
      setDeployments(data.deployments);
    } catch (error) {
      setLoadError(getErrorMessage(error, 'Unable to load deployments. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeployments();
  }, [loadDeployments]);

  const services = useMemo(
    () => [...new Set(deployments.map(({ service }) => service))].sort((a, b) => a.localeCompare(b)),
    [deployments],
  );

  const filteredDeployments = useMemo(() => deployments.filter((deployment) => (
    (!filters.service || deployment.service === filters.service)
    && (!filters.environment || deployment.environment === filters.environment)
    && (!filters.status || deployment.status === filters.status)
  )), [deployments, filters]);

  const closeForm = () => {
    if (!saving) {
      setFormOpen(false);
      setFormDeployment(null);
      setActionError('');
    }
  };

  const saveDeployment = async (values) => {
    setSaving(true);
    setActionError('');
    try {
      if (formDeployment) {
        const { data } = await api.patch(`/deployments/${formDeployment._id}`, values);
        setDeployments((current) => current.map((deployment) => (
          deployment._id === data.deployment._id ? data.deployment : deployment
        )).sort((a, b) => new Date(b.deployedAt) - new Date(a.deployedAt)));
      } else {
        const { data } = await api.post('/deployments', values);
        setDeployments((current) => [data.deployment, ...current]
          .sort((a, b) => new Date(b.deployedAt) - new Date(a.deployedAt)));
      }
      setFormOpen(false);
      setFormDeployment(null);
    } catch (error) {
      setActionError(getErrorMessage(error, 'Unable to save deployment. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const deleteDeployment = async (id) => {
    setActionError('');
    try {
      await api.delete(`/deployments/${id}`);
      setDeployments((current) => current.filter((deployment) => deployment._id !== id));
      setDeletingId(null);
    } catch (error) {
      setActionError(getErrorMessage(error, 'Unable to delete deployment. Please try again.'));
      setDeletingId(null);
    }
  };

  const openCreateForm = () => {
    setActionError('');
    setFormDeployment(null);
    setFormOpen(true);
  };

  const openEditForm = (deployment) => {
    setActionError('');
    setFormDeployment(deployment);
    setFormOpen(true);
  };

  return (
    <main className="deployments-page">
      <div className="deployments-heading">
        <div>
          <h1>Deployments</h1>
          <p className="muted">Track releases across your services and environments.</p>
        </div>
        <button className="button button-primary" type="button" onClick={openCreateForm}>
          Add deployment
        </button>
      </div>

      <DeploymentFilters
        filters={filters}
        services={services}
        onChange={setFilters}
        onClear={() => setFilters(EMPTY_FILTERS)}
      />

      {actionError && !formOpen && <p className="form-error" role="alert">{actionError}</p>}

      {loading ? (
        <p className="deployment-state" role="status">Loading deployments…</p>
      ) : loadError ? (
        <div className="deployment-state deployment-state-error" role="alert">
          <p>{loadError}</p>
          <button className="button button-primary" type="button" onClick={loadDeployments}>Retry</button>
        </div>
      ) : deployments.length === 0 ? (
        <p className="deployment-empty">No deployments yet. Add one to get started.</p>
      ) : (
        <DeploymentTable
          deployments={filteredDeployments}
          onEdit={openEditForm}
          onDelete={setDeletingId}
          deletingId={deletingId}
          onConfirmDelete={deleteDeployment}
          onCancelDelete={() => setDeletingId(null)}
        />
      )}

      {formOpen && (
        <div className="deployment-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeForm();
        }}>
          <section
            className="deployment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="deployment-modal-title"
          >
            <div className="deployment-modal-heading">
              <h2 id="deployment-modal-title">{formDeployment ? 'Edit deployment' : 'Add deployment'}</h2>
              <button className="button button-quiet" type="button" onClick={closeForm} disabled={saving} aria-label="Close dialog">
                ×
              </button>
            </div>
            <DeploymentForm
              key={formDeployment?._id || 'new'}
              deployment={formDeployment}
              onSubmit={saveDeployment}
              onCancel={closeForm}
              saving={saving}
              error={actionError}
            />
          </section>
        </div>
      )}
    </main>
  );
}
