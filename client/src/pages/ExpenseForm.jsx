import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Card, CardContent, MenuItem, Stack, TextField } from '@mui/material';
import { createExpense, getExpense, updateExpense } from '../api/api.js';
import { CATEGORIES, PAYMENT_MODES, toDateInput, todayInput } from '../constants.js';
import { useNotify } from '../components/NotificationProvider.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { ErrorState, Loading } from '../components/PageState.jsx';

const emptyForm = () => ({
  description: '',
  amount: '',
  category: 'Food',
  paymentMode: 'UPI',
  date: todayInput(),
  note: '',
});

// One page for both "Add expense" (/expenses/new) and "Edit expense" (/expenses/:id/edit).
export default function ExpenseForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const notify = useNotify();

  const [form, setForm] = useState(emptyForm());
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) {
      setForm(emptyForm());
      return undefined;
    }
    let ignore = false;
    setLoading(true);
    getExpense(id)
      .then((expense) => {
        if (ignore) return;
        setForm({
          description: expense.description,
          amount: String(expense.amount),
          category: expense.category,
          paymentMode: expense.paymentMode,
          date: toDateInput(expense.date),
          note: expense.note || '',
        });
      })
      .catch((err) => {
        if (!ignore) setLoadError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id, isEdit]);

  const handleChange = (field) => (event) => {
    setForm((f) => ({ ...f, [field]: event.target.value }));
    setErrors((e) => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const found = {};
    if (!form.description.trim()) found.description = 'Enter a description';
    if (!form.amount || Number(form.amount) <= 0) found.amount = 'Enter an amount greater than 0';
    if (!form.date) found.date = 'Pick a date';
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = { ...form, description: form.description.trim(), amount: Number(form.amount) };
    setSaving(true);
    try {
      const result = isEdit ? await updateExpense(id, payload) : await createExpense(payload);
      if (result.warning) notify(result.warning.message, 'warning');
      else notify(isEdit ? 'Expense updated' : 'Expense added');
      navigate('/expenses');
    } catch (err) {
      notify(err.message, 'error');
      setSaving(false);
    }
  };

  if (loading) return <Loading />;
  if (loadError) return <ErrorState message={loadError} />;

  return (
    <>
      <PageHeader
        title={isEdit ? 'Edit expense' : 'Add expense'}
        subtitle="Saving checks this category's budget and warns you if the limit is close or crossed."
      />
      <Card sx={{ maxWidth: 640 }}>
        <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2.5}>
              <TextField
                label="Description"
                value={form.description}
                onChange={handleChange('description')}
                error={Boolean(errors.description)}
                helperText={errors.description}
                required
                autoFocus
              />
              <TextField
                label="Amount (₹)"
                type="number"
                value={form.amount}
                onChange={handleChange('amount')}
                error={Boolean(errors.amount)}
                helperText={errors.amount}
                inputProps={{ min: 0, step: '0.01' }}
                required
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5}>
                <TextField
                  select
                  fullWidth
                  label="Category"
                  value={form.category}
                  onChange={handleChange('category')}
                >
                  {CATEGORIES.map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  fullWidth
                  label="Paid by"
                  value={form.paymentMode}
                  onChange={handleChange('paymentMode')}
                >
                  {PAYMENT_MODES.map((m) => (
                    <MenuItem key={m} value={m}>
                      {m}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
              <TextField
                label="Date"
                type="date"
                value={form.date}
                onChange={handleChange('date')}
                error={Boolean(errors.date)}
                helperText={errors.date}
                InputLabelProps={{ shrink: true }}
                required
              />
              <TextField
                label="Note (optional)"
                value={form.note}
                onChange={handleChange('note')}
                multiline
                minRows={2}
                inputProps={{ maxLength: 300 }}
              />
              <Stack direction="row" spacing={2}>
                <Button type="submit" variant="contained" disabled={saving}>
                  {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Save expense'}
                </Button>
                <Button color="inherit" onClick={() => navigate('/expenses')} disabled={saving}>
                  Cancel
                </Button>
              </Stack>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </>
  );
}
