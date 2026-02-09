import { CssBaseline } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { makeTheme } from '@renderer/app/theme';
import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from 'react';

interface ThemeContextType {
  mode: 'light' | 'dark';
  theme: ReturnType<typeof makeTheme>;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useThemeController = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error(
      'useThemeController must be used within ThemeControllerProvider'
    );
  }
  return context;
};

interface ThemeControllerProviderProps {
  children: ReactNode;
}

export const ThemeControllerProvider: React.FC<
  ThemeControllerProviderProps
> = ({ children }) => {
  const [mode, setMode] = useState<'light' | 'dark'>('light');

  const theme = useMemo(() => makeTheme(mode), [mode]);

  const toggleTheme = () => {
    setMode(prevMode => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const contextValue: ThemeContextType = {
    mode,
    theme,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};
