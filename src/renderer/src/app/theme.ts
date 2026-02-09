import { createTheme, alpha } from '@mui/material/styles';

const APPLE = {
  light: {
    primary: '#007AFF',
    success: '#34C759',
    error: '#FF3B30',
    warning: '#FF9500',
    text: { primary: '#111111', secondary: '#6E6E73' },
    bg: { default: '#F9F9FB', paper: '#FFFFFF' },
  },
  dark: {
    primary: '#0A84FF',
    success: '#30D158',
    error: '#FF453A',
    warning: '#FF9F0A',
    text: { primary: '#F5F5F7', secondary: '#A1A1A6' },
    bg: { default: '#0C0C0F', paper: '#1C1C1E' },
  },
};

export const makeTheme = (mode: 'light' | 'dark', primary?: string) =>
  createTheme({
    cssVariables: true,
    colorSchemes: { light: true, dark: true },
    palette: {
      mode,
      primary: { main: primary || APPLE[mode].primary },
      success: { main: APPLE[mode].success },
      error: { main: APPLE[mode].error },
      warning: { main: APPLE[mode].warning },
      background: {
        default: APPLE[mode].bg.default,
        paper: APPLE[mode].bg.paper,
      },
      text: {
        primary: APPLE[mode].text.primary,
        secondary: APPLE[mode].text.secondary,
      },
    },
    shape: { borderRadius: 12 },

    typography: {
      fontFamily: `-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display","Helvetica Neue",Arial,sans-serif`,
      h4: { fontWeight: 700, letterSpacing: 0 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
      body1: { lineHeight: 1.5 },
      body2: { lineHeight: 1.45 },
    },

    shadows: [
      'none',
      '0 2px 8px rgba(0,0,0,0.08)',
      '0 4px 16px rgba(0,0,0,0.10)',
      '0 6px 20px rgba(0,0,0,0.12)',
      ...Array(21).fill('0 6px 20px rgba(0,0,0,0.12)'),
    ] as any,

    components: {
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 16,
            borderColor: alpha(theme.palette.divider, 0.6),
            transition: 'box-shadow .2s ease, transform .2s ease',
            '&:hover': {
              transform: 'translateY(-1px)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            },
          }),
        },
      },
      MuiButton: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 12,
            padding: '10px 20px',
            fontWeight: 600,
            boxShadow: '0 2px 6px rgba(0,0,0,0.10)',
            '&:hover': {
              boxShadow: '0 6px 16px rgba(0,0,0,0.15)',
              transform: 'translateY(-1px)',
            },
          }),
          containedPrimary: ({ theme }) => ({
            color: theme.palette.getContrastText(theme.palette.primary.main),
          }),
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: ({ theme }) => ({
            backdropFilter: 'saturate(180%) blur(12px)',
            backgroundImage: 'none',
            // слегка «стеклянный» эффект для светлой/тёмной
            backgroundColor:
              theme.palette.mode === 'light'
                ? alpha('#FFFFFF', 0.75)
                : alpha('#1C1C1E', 0.75),
          }),
        },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0, color: 'default' },
        styleOverrides: {
          root: ({ theme }) => ({
            backdropFilter: 'saturate(180%) blur(14px)',
            backgroundColor:
              theme.palette.mode === 'light'
                ? alpha('#FFFFFF', 0.7)
                : alpha('#1C1C1E', 0.7),
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          }),
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: {
          root: ({ theme }) => ({
            '& .MuiOutlinedInput-root': {
              borderRadius: 12,
              backgroundColor:
                theme.palette.mode === 'light'
                  ? alpha('#000', 0.02)
                  : alpha('#fff', 0.04),
              transition: 'background-color .2s ease, box-shadow .2s ease',
              '&:hover': {
                backgroundColor:
                  theme.palette.mode === 'light'
                    ? alpha('#000', 0.04)
                    : alpha('#fff', 0.06),
              },
              '&.Mui-focused': {
                boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.2)}`,
              },
            },
          }),
        },
      },
      MuiChip: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 10,
            fontWeight: 600,
            '&.MuiChip-outlined': {
              borderColor: alpha(theme.palette.divider, 0.6),
            },
          }),
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: { height: 8, borderRadius: 4 },
          bar: ({ theme }) => ({
            borderRadius: 4,
            transition: 'width .5s ease',
          }),
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: ({ theme }) => ({
            height: 3,
            borderRadius: 2,
            backgroundColor: theme.palette.primary.main,
          }),
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: ({ theme }) => ({
            backdropFilter: 'saturate(180%) blur(12px)',
            backgroundColor:
              theme.palette.mode === 'light'
                ? alpha('#FFFFFF', 0.85)
                : alpha('#1C1C1E', 0.85),
          }),
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: ({ theme }) => ({
            borderRadius: 10,
            padding: '8px 10px',
            fontSize: 12,
            backgroundColor:
              theme.palette.mode === 'light' ? '#111' : '#EDEDED',
            color: theme.palette.mode === 'light' ? '#fff' : '#111',
          }),
        },
      },
    },
  });
