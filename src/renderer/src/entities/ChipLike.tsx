import { Box } from '@mui/material';

export function ChipLike({
  success,
  text,
}: {
  success: boolean;
  text: string;
}) {
  return (
    <Box
      sx={{
        px: 1.2,
        py: 0.6,
        borderRadius: 1.5,
        bgcolor: success ? 'success.100' : 'error.100',
        color: success ? 'success.800' : 'error.800',
        fontSize: 12,
      }}
    >
      {text}
    </Box>
  );
}
