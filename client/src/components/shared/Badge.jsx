import { getPriorityConfig, getStatusConfig } from '../../utils/helpers';

const Badge = ({ type, value }) => {
  let config;

  if (type === 'priority') config = getPriorityConfig(value);
  else if (type === 'status') config = getStatusConfig(value);
  else config = { label: value, color: 'badge-gray' };

  return (
    <span className={`badge ${config.color}`}>
      {type === 'priority' && (
        <span className={`w-1.5 h-1.5 rounded-full mr-1 ${config.dot}`} />
      )}
      {config.label}
    </span>
  );
};

export default Badge;
