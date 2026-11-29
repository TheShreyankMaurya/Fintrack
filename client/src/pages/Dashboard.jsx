import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Link,
  List,
  ListItem,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getDashboard } from '../api/api.js';
import {
  CATEGORY_COLORS,
  currentMonth,
  formatDate,
  formatINR,
  monthLabel,
  monthShort,
} from '../constants.js';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import CategoryLabel from '../components/CategoryLabel.jsx';
import BudgetProgress from '../components/BudgetProgress.jsx';
import { ErrorState, Loading } from '../components/PageState.jsx';

export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    getDashboard(month)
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

  const header = (
    <PageHeader
      title="Dashboard"
      subtitle={`Your spending overview for ${monthLabel(month)}`}
      action={
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <TextField
            type="month"
            label="Month"
            size="small"
            value={month}
            onChange={(e) => e.target.value && setMonth(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <Button component={RouterLink} to="/expenses/new" variant="contained" startIcon={<AddIcon />}>
            Add expense
          </Button>
        </Stack>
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

  const barData = data.monthlyTotals.map((m) => ({
    name: monthShort(m.month),
    total: m.total,
    current: m.month === data.month,
  }));

  let changeCaption = 'No spending last month to compare';
  let changeColor = 'text.secondary';
  if (data.changePercent !== null) {
    const down = data.changePercent <= 0;
    changeCaption = `${Math.abs(data.changePercent)}% ${down ? 'lower' : 'higher'} than last month`;
    changeColor = down ? 'primary.main' : 'error.main';
  }

  return (
    <>
      {header}

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
          mb: 2,
        }}
      >
        <StatCard
          label="Total spent"
          value={formatINR(data.totalSpent)}
          caption={changeCaption}
          captionColor={changeColor}
        />
        <StatCard
          label="Budget left"
          value={data.budgetLeft === null ? 'Not set' : formatINR(data.budgetLeft)}
          caption={data.totalBudget ? `of ${formatINR(data.totalBudget)} monthly budget` : 'Set budgets to track this'}
        />
        <StatCard
          label="Top category"
          value={data.topCategory ? data.topCategory.category : 'None yet'}
          caption={data.topCategory ? `${formatINR(data.topCategory.total)} this month` : 'No expenses this month'}
        />
        <StatCard label="Transactions" value={data.count} caption="logged this month" />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
          mb: 2,
        }}
      >
        <Card>
          <CardContent>
            <Typography variant="h6">Monthly spending</Typography>
            <Typography variant="body2" color="text.secondary">
              Last six months
            </Typography>
            <Box sx={{ mt: 2 }}>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={barData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#E3EAE6" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={56} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip formatter={(value) => formatINR(value)} cursor={{ fill: 'rgba(15,118,110,0.06)' }} />
                  <Bar dataKey="total" name="Spent" radius={[8, 8, 0, 0]} maxBarSize={56}>
                    {barData.map((entry) => (
                      <Cell key={entry.name} fill={entry.current ? '#0F766E' : '#9FD3CC'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6">By category</Typography>
            {data.byCategory.length === 0 ? (
              <Typography color="text.secondary" sx={{ mt: 2 }}>
                No expenses this month.
              </Typography>
            ) : (
              <>
                <Box sx={{ position: 'relative', mt: 1 }}>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={data.byCategory}
                        dataKey="total"
                        nameKey="category"
                        innerRadius={62}
                        outerRadius={90}
                        stroke="none"
                      >
                        {data.byCategory.map((row) => (
                          <Cell key={row.category} fill={CATEGORY_COLORS[row.category] || '#64748B'} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatINR(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <Typography sx={{ fontWeight: 700 }}>{formatINR(data.totalSpent)}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      spent
                    </Typography>
                  </Box>
                </Box>
                <Stack spacing={1} sx={{ mt: 1 }}>
                  {data.byCategory.map((row) => (
                    <Box key={row.category} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <CategoryLabel category={row.category} />
                      <Typography variant="body2" color="text.secondary">
                        {Math.round((row.total / data.totalSpent) * 100)}%
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </>
            )}
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '3fr 2fr' } }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">Recent expenses</Typography>
              <Link component={RouterLink} to="/expenses" underline="none" sx={{ fontWeight: 700 }}>
                View all
              </Link>
            </Box>
            {data.recent.length === 0 ? (
              <Typography color="text.secondary" sx={{ mt: 2 }}>
                Nothing logged yet. Add your first expense to get started.
              </Typography>
            ) : (
              <List disablePadding sx={{ mt: 1 }}>
                {data.recent.map((expense) => (
                  <ListItem
                    key={expense._id}
                    divider
                    disableGutters
                    secondaryAction={
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography sx={{ fontWeight: 700 }}>{formatINR(expense.amount)}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(expense.date)}
                        </Typography>
                      </Box>
                    }
                  >
                    <ListItemText
                      primary={expense.description}
                      secondary={<CategoryLabel category={expense.category} />}
                      primaryTypographyProps={{ fontWeight: 600 }}
                      secondaryTypographyProps={{ component: 'div' }}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Budget status</Typography>
              <Link component={RouterLink} to="/budgets" underline="none" sx={{ fontWeight: 700 }}>
                Manage
              </Link>
            </Box>
            {data.budgets.length === 0 ? (
              <Typography color="text.secondary">
                No budgets yet.{' '}
                <Link component={RouterLink} to="/budgets">
                  Set your first budget
                </Link>
                .
              </Typography>
            ) : (
              <Stack spacing={2.5}>
                {data.budgets.map((b) => (
                  <BudgetProgress key={b.category} {...b} />
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Box>
    </>
  );
}
