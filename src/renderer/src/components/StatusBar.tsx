import { Box, Button, Stack, Typography } from '@mui/material';
import { ru as strings } from '../shared/i18n/strings';

export function StatusBar({
  answered,
  total,
  attempts,
  onReset,
  onFinish,
  disabled,
}: {
  answered: number;
  total: number;
  attempts: number;
  onReset: () => void;
  onFinish: () => void;
  disabled?: boolean;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        mb: 2,
        gap: 2,
        flexWrap: 'wrap',
      }}
    >
      <Typography variant='body1' aria-live='polite'>
        {strings.progress
          .replace('{x}', String(answered))
          .replace('{y}', String(total))}{' '}
        • {strings.attemptsCount.replace('{n}', String(attempts))}
      </Typography>
      <Stack direction='row' spacing={1}>
        <Button variant='outlined' onClick={onReset} disabled={disabled}>
          {strings.resetAnswers}
        </Button>
        <Button variant='contained' onClick={onFinish} disabled={disabled}>
          {strings.finishAttempt}
        </Button>
      </Stack>
    </Box>
  );
}
