import { Box } from '@mui/material';
import { CATEGORY_COLORS } from '../constants.js';

// A coloured dot followed by the category name.
export default function CategoryLabel({ category }) {
  return (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      <Box
        component="span"
        sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: CATEGORY_COLORS[category] || '#64748B' }}
      />
      {category}
    </Box>
  );
}
