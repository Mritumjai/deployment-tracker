function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

function statusLabel(status) {
  return (status || '').replace('_', ' ');
}

export default function DeploymentTable({ deployments, onEdit, onDelete, deletingId, onConfirmDelete, onCancelDelete }) {
  if (!deployments.length) {
    return <p className="deployment-empty">No deployments match these filters.</p>;
  }

  return (
    <div className="deployment-table-wrap">
      <table className="deployment-table">
        <thead>
          <tr>
            <th scope="col">Service</th>
            <th scope="col">Environment</th>
            <th scope="col">Version</th>
            <th scope="col">Status</th>
            <th scope="col">Deployed at</th>
            <th scope="col"><span className="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {deployments.map((deployment) => (
            <tr key={deployment._id}>
              <td data-label="Service">{deployment.service}</td>
              <td data-label="Environment">{deployment.environment}</td>
              <td data-label="Version">{deployment.version}</td>
              <td data-label="Status">
                <span className={`deployment-badge status-${deployment.status}`}>
                  {statusLabel(deployment.status)}
                </span>
              </td>
              <td data-label="Deployed at">{formatDate(deployment.deployedAt)}</td>
              <td className="deployment-actions">
                {deletingId === deployment._id ? (
                  <span className="delete-confirmation">
                    <span>Delete this deployment?</span>
                    <button className="button button-danger" type="button" onClick={() => onConfirmDelete(deployment._id)}>
                      Confirm
                    </button>
                    <button className="button button-quiet" type="button" onClick={onCancelDelete}>
                      Cancel
                    </button>
                  </span>
                ) : (
                  <>
                    <button className="button button-quiet" type="button" onClick={() => onEdit(deployment)}>
                      Edit
                    </button>
                    <button className="button button-quiet" type="button" onClick={() => onDelete(deployment._id)}>
                      Delete
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
