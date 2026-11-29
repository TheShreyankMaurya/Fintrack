import { Card, CardContent, Typography } from '@mui/material';

export default function StatCard({ label, value, caption, captionColor = 'text.secondary' }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          {label}
        </Typography>
        <Typography variant="h4" sx={{ mt: 0.75 }}>
          {value}
        </Typography>
        {caption && (
          <Typography variant="body2" sx={{ mt: 0.5, color: captionColor }}>
            {caption}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
