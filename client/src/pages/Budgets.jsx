import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { getBudgets, removeBudget, saveBudget } from '../api/api.js';
import { currentMonth, formatINR, monthLabel } from '../constants.js';
import { useNotify } from '../components/NotificationProvider.jsx';
import PageHeader from '../components/PageHeader.jsx';
import CategoryLabel from '../components/CategoryLabel.jsx';
import { STATUS_META } from '../components/BudgetProgress.jsx';
import { ErrorState, Loading } from '../components/PageState.jsx';

export default function Budgets() {
  const notify = useNotify();

  const [month, setMonth] = useState(currentMonth());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [editing, setEditing] = useState(null); // the budget item being edited
  const [limitInput, setLimitInput] = useState('');
  const [limitError, setLimitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    getBudgets(month)
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [month, reloadKey]);

  const openEditor = (item) => {
    setEditing(item);
    setLimitInput(item.limit ? String(item.limit) : '');
    setLimitError('');
  };

  const closeEditor = () => {
    if (!saving) setEditing(null);
  };

  const handleSave = async () => {
    const limit = Number(limitInput);
    if (!limit || limit <= 0) {
      setLimitError('Enter a limit greater than 0');
      return;
    }
    setSaving(true);
    try {
      await saveBudget(editing.category, limit);
      notify(`${editing.category} budget saved`);
      setEditing(null);
      setReloadKey((k) => k + 1);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    setSaving(true);
    try {
      await removeBudget(editing.category);
      notify(`${editing.category} budget removed`);
      setEditing(null);
      setReloadKey((k) => k + 1);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const header = (
    <PageHeader
      title="Budgets"
      subtitle={`Set a monthly limit for each category. ${monthLabel(month)}`}
      action={
        <TextField
          type="month"
          label="Month"
          size="small"
          value={month}
          onChange={(e) => e.target.value && setMonth(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      }
    />
  );

  if (loading && !data) {
    return (
      <>
        {header}
        <Loading />
      </>
    );
  }
  if (error) {
    return (
      <>
        {header}
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      </>
    );
  }

  const overBudget = data.budgets.filter((b) => b.status === 'over');
  const overallPercent = data.totalLimit ? Math.round((data.totalSpent / data.totalLimit) * 100) : 0;

  return (
    <>
      {header}

      {overBudget.map((b) => (
        <Alert key={b.category} severity="error" sx={{ mb: 2 }}>
          <strong>{b.category} is over budget by {formatINR(b.spent - b.limit)}.</strong> You have spent{' '}
          {formatINR(b.spent)} against a limit of {formatINR(b.limit)}.
        </Alert>
      ))}

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1 }}>
            <Typography variant="h6">Overall this month</Typography>
            <Typography color="text.secondary">
              {data.totalLimit
                ? `${formatINR(data.totalSpent)} of ${formatINR(data.totalLimit)} budgeted`
                : `${formatINR(data.totalSpent)} spent, no budgets set`}
            </Typography>
          </Box>
          {data.totalLimit > 0 && (
            <>
              <LinearProgress
                variant="determinate"
                value={Math.min(overallPercent, 100)}
                color={overallPercent > 100 ? 'error' : overallPercent >= 80 ? 'warning' : 'primary'}
                sx={{ height: 12, borderRadius: 6, mt: 2, bgcolor: '#E3EAE6' }}
                aria-label="Overall budget used"
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {overallPercent}% of the combined budget used
              </Typography>
            </>
          )}
        </CardContent>
      </Card>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' },
        }}
      >
        {data.budgets.map((item) => {
          const meta = STATUS_META[item.status];
          return (
            <Card
              key={item.category}
              sx={item.status === 'over' ? { borderColor: 'error.main' } : undefined}
            >
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, height: '100%' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6" component="div">
                    <CategoryLabel category={item.category} />
                  </Typography>
                  {meta && (
                    <Typography variant="body2" color={`${meta.color}.main`} sx={{ fontWeight: 700 }}>
                      {meta.label}
                    </Typography>
                  )}
                </Box>

                <Typography variant="h5">
                  {formatINR(item.spent)}{' '}
                  <Typography component="span" color="text.secondary" variant="body2">
                    {item.limit ? `of ${formatINR(item.limit)}` : 'spent, no limit set'}
                  </Typography>
                </Typography>

                {item.limit ? (
                  <>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(item.percent, 100)}
                      color={meta.color}
                      sx={{ height: 10, borderRadius: 5, bgcolor: '#E3EAE6' }}
                      aria-label={`${item.category} budget used`}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {item.percent}% used ·{' '}
                      {item.remaining >= 0
                        ? `${formatINR(item.remaining)} left`
                        : `${formatINR(-item.remaining)} over`}
                    </Typography>
                  </>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Set a monthly limit to get warnings before you overspend.
                  </Typography>
                )}

                <Box sx={{ mt: 'auto', pt: 1 }}>
                  <Button
                    variant={item.limit ? 'outlined' : 'contained'}
                    color={item.limit ? 'inherit' : 'primary'}
                    onClick={() => openEditor(item)}
                  >
                    {item.limit ? 'Edit limit' : 'Set budget'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Dialog open={Boolean(editing)} onClose={closeEditor} fullWidth maxWidth="xs">
        <DialogTitle>{editing?.limit ? 'Edit' : 'Set'} {editing?.category} budget</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin="dense"
            label="Monthly limit (₹)"
            type="number"
            value={limitInput}
            onChange={(e) => {
              setLimitInput(e.target.value);
              setLimitError('');
            }}
            error={Boolean(limitError)}
            helperText={limitError}
            inputProps={{ min: 1 }}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, justifyContent: 'space-between' }}>
          <Box>
            {editing?.limit && (
              <Button color="error" onClick={handleRemove} disabled={saving}>
                Remove budget
              </Button>
            )}
          </Box>
          <Stack direction="row" spacing={1}>
            <Button color="inherit" onClick={closeEditor} disabled={saving}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSave} disabled={saving}>
              Save
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
    </>
  );
}
