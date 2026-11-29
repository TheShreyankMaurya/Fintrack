import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: { main: '#0F766E' },
    warning: { main: '#B45309' },
    error: { main: '#B91C1C' },
    background: { default: '#F3F6F4', paper: '#FFFFFF' },
    text: { primary: '#10231C', secondary: '#55655E' },
    divider: '#DDE5E0',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "'DM Sans', system-ui, sans-serif",
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 16 } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44, borderRadius: 12 } },
    },
    MuiTableCell: {
      styleOverrides: { head: { fontWeight: 700, color: '#55655E' } },
    },
  },
});

export default theme;
