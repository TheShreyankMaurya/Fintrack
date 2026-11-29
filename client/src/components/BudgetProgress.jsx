import { Box, LinearProgress, Typography } from '@mui/material';
import { formatINR } from '../constants.js';

export const STATUS_META = {
  ok: { label: 'On track', color: 'primary' },
  near: { label: 'Nearing limit', color: 'warning' },
  over: { label: 'Over budget', color: 'error' },
};

// Progress bar for one category. Status is shown as text as well as colour.
export default function BudgetProgress({ category, spent, limit, status, percent }) {
  const meta = STATUS_META[status] || STATUS_META.ok;
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
        <Typography sx={{ fontWeight: 700 }}>{category}</Typography>
        <Typography color="text.secondary" variant="body2">
          {formatINR(spent)} / {formatINR(limit)}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={Math.min(percent, 100)}
        color={meta.color}
        sx={{ height: 8, borderRadius: 4, mt: 1, bgcolor: '#E3EAE6' }}
        aria-label={`${category} budget used`}
      />
      <Typography variant="caption" color={`${meta.color}.main`} sx={{ fontWeight: 700 }}>
        {meta.label}
        {status === 'over' && ` by ${formatINR(spent - limit)}`}
      </Typography>
    </Box>
  );
}
