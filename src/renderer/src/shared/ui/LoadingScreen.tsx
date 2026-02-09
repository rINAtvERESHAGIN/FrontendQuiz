import { Box, LinearProgress, Typography, Fade } from '@mui/material';
import { styled } from '@mui/material/styles';
import React from 'react';

interface LoadingScreenProps {
  open: boolean;
  message?: string;
}

const LoadingOverlay = styled(Box)(({ theme }) => ({
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: theme.zIndex.modal + 100,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor:
    theme.palette.mode === 'light'
      ? 'rgba(255, 255, 255, 0.85)'
      : 'rgba(0, 0, 0, 0.85)',
  backdropFilter: 'blur(8px)',
  transition: 'opacity 0.3s ease-in-out',
}));

const LoadingContent = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(3),
  padding: theme.spacing(4),
  borderRadius: theme.spacing(2),
  backgroundColor:
    theme.palette.mode === 'light'
      ? 'rgba(255, 255, 255, 0.9)'
      : 'rgba(28, 28, 30, 0.9)',
  minWidth: 300,
  maxWidth: 400,
}));

const StyledProgress = styled(LinearProgress)(({ theme }) => ({
  width: '100%',
  height: 8,
  borderRadius: 4,
  backgroundColor:
    theme.palette.mode === 'light'
      ? 'rgba(0, 0, 0, 0.1)'
      : 'rgba(255, 255, 255, 0.1)',
  '& .MuiLinearProgress-bar': {
    borderRadius: 4,
    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.light})`,
  },
}));

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  open,
  message = 'Загрузка...',
}) => {
  return (
    <Fade in={open} timeout={300}>
      <LoadingOverlay>
        <LoadingContent>
          <Typography
            variant='h6'
            color='text.primary'
            sx={{ clfontWeight: 600, textAlign: 'center' }}
          >
            {message}
          </Typography>
          <StyledProgress />
        </LoadingContent>
      </LoadingOverlay>
    </Fade>
  );
};
