const ENVIRONMENTS = ['dev', 'staging', 'production'];
const STATUSES = ['success', 'failed', 'rolled_back', 'in_progress'];

export default function DeploymentFilters({ filters, services, onChange, onClear }) {
  const update = (event) => {
    onChange({ ...filters, [event.target.name]: event.target.value });
  };

  return (
    <div className="deployment-filters" aria-label="Filter deployments">
      <label>
        Service
        <select name="service" value={filters.service} onChange={update}>
          <option value="">All services</option>
          {services.map((service) => <option key={service} value={service}>{service}</option>)}
        </select>
      </label>
      <label>
        Environment
        <select name="environment" value={filters.environment} onChange={update}>
          <option value="">All environments</option>
          {ENVIRONMENTS.map((environment) => (
            <option key={environment} value={environment}>{environment}</option>
          ))}
        </select>
      </label>
      <label>
        Status
        <select name="status" value={filters.status} onChange={update}>
          <option value="">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>{status.replace('_', ' ')}</option>
          ))}
        </select>
      </label>
      <button className="button button-quiet" type="button" onClick={onClear}>Clear filters</button>
    </div>
  );
}
