import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlined from '@mui/icons-material/EditOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import { deleteExpense, getExpenses } from '../api/api.js';
import { CATEGORIES, formatDate, formatINR } from '../constants.js';
import { useNotify } from '../components/NotificationProvider.jsx';
import PageHeader from '../components/PageHeader.jsx';
import CategoryLabel from '../components/CategoryLabel.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { ErrorState, Loading } from '../components/PageState.jsx';

const PAGE_SIZE = 8;

export default function Expenses() {
  const navigate = useNavigate();
  const notify = useNotify();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);

  const [result, setResult] = useState({ expenses: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [toDelete, setToDelete] = useState(null);

  // Wait until the user stops typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    getExpenses({ search, category, from, to, page, limit: PAGE_SIZE })
      .then((data) => {
        if (!ignore) setResult(data);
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
  }, [search, category, from, to, page, reloadKey]);

  const handleDelete = async () => {
    try {
      await deleteExpense(toDelete._id);
      notify('Expense deleted');
      if (result.expenses.length === 1 && page > 1) setPage(page - 1);
      else setReloadKey((k) => k + 1);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setToDelete(null);
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearch('');
    setCategory('');
    setFrom('');
    setTo('');
    setPage(1);
  };

  const hasFilters = searchInput || category || from || to;

  return (
    <>
      <PageHeader
        title="Expenses"
        subtitle="Search, filter and manage everything you have spent."
        action={
          <Button component={RouterLink} to="/expenses/new" variant="contained" startIcon={<AddIcon />}>
            Add expense
          </Button>
        }
      />

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: '2fr 1fr 1fr 1fr auto' },
              alignItems: 'center',
            }}
          >
            <TextField
              label="Search"
              placeholder="Search description"
              size="small"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              label="Category"
              size="small"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All categories</MenuItem>
              {CATEGORIES.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              type="date"
              label="From"
              size="small"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              type="date"
              label="To"
              size="small"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
              InputLabelProps={{ shrink: true }}
            />
            <Button onClick={clearFilters} disabled={!hasFilters} color="inherit">
              Clear
            </Button>
          </Box>
        </CardContent>
      </Card>

      {error && <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />}

      {!error && (
        <Paper variant="outlined" sx={{ borderRadius: 4, overflow: 'hidden' }}>
          {loading && result.expenses.length === 0 ? (
            <Loading />
          ) : result.expenses.length === 0 ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <Typography sx={{ fontWeight: 700 }}>No expenses found</Typography>
              <Typography color="text.secondary">
                {hasFilters ? 'Try changing or clearing your filters.' : 'Add your first expense to see it here.'}
              </Typography>
            </Box>
          ) : (
            <TableContainer sx={{ opacity: loading ? 0.6 : 1 }}>
              <Table sx={{ minWidth: 640 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Paid by</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {result.expenses.map((expense) => (
                    <TableRow key={expense._id} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>
                        {formatDate(expense.date)}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{expense.description}</TableCell>
                      <TableCell>
                        <CategoryLabel category={expense.category} />
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{expense.paymentMode}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        {formatINR(expense.amount)}
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Tooltip title="Edit">
                          <IconButton
                            aria-label={`Edit ${expense.description}`}
                            onClick={() => navigate(`/expenses/${expense._id}/edit`)}
                          >
                            <EditOutlined />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            aria-label={`Delete ${expense.description}`}
                            color="error"
                            onClick={() => setToDelete(expense)}
                          >
                            <DeleteOutline />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          {result.total > 0 && (
            <TablePagination
              component="div"
              count={result.total}
              page={page - 1}
              rowsPerPage={PAGE_SIZE}
              rowsPerPageOptions={[PAGE_SIZE]}
              onPageChange={(event, newPage) => setPage(newPage + 1)}
            />
          )}
        </Paper>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this expense?"
        message={toDelete ? `"${toDelete.description}" (${formatINR(toDelete.amount)}) will be removed permanently.` : ''}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
