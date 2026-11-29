import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import TrackChangesOutlined from '@mui/icons-material/TrackChangesOutlined';

const DRAWER_WIDTH = 240;

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/', icon: <DashboardOutlined />, end: true },
  { label: 'Expenses', to: '/expenses', icon: <ReceiptLongOutlined />, end: false },
  { label: 'Budgets', to: '/budgets', icon: <TrackChangesOutlined />, end: false },
];

function Brand() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1 }}>
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 2.5,
          bgcolor: '#14B8A6',
          color: '#0E2A24',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: 20,
        }}
      >
        ₹
      </Box>
      <Typography variant="h6" sx={{ color: '#fff' }}>
        FinTrack
      </Typography>
    </Box>
  );
}

function SidebarContent({ onNavigate }) {
  return (
    <Box sx={{ p: 2, pt: 3.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Brand />
      <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.to}
            component={NavLink}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            sx={{
              minHeight: 44,
              borderRadius: 2.5,
              color: '#B7CEC6',
              '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 40 },
              '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
              '&.active': { bgcolor: 'rgba(255,255,255,0.12)', color: '#fff' },
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 700 }} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );
}

const paperSx = {
  width: DRAWER_WIDTH,
  bgcolor: '#0E2A24',
  color: '#E6F2EE',
  border: 0,
};

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="static" elevation={0} sx={{ display: { md: 'none' }, bgcolor: '#0E2A24' }}>
        <Toolbar>
          <IconButton edge="start" color="inherit" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ ml: 1 }}>
            FinTrack
          </Typography>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': paperSx }}
      >
        <SidebarContent onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      <Drawer
        variant="permanent"
        open
        sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': paperSx }}
      >
        <SidebarContent />
      </Drawer>

      <Box component="main" sx={{ ml: { md: `${DRAWER_WIDTH}px` }, p: { xs: 2, sm: 3, md: 5 } }}>
        <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
