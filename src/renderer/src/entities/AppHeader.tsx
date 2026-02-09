import { AppBar, Tooltip, IconButton } from '@mui/material';
import {
  StyledToolbar,
  MobileMenuButton,
  AppTitleContainer,
  AppTitle,
  ActiveDatasetName,
  AddButton,
} from '@renderer/shared/styled/App.styled';
import MenuIcon from '@mui/icons-material/Menu';
import { ru as strings } from '../shared/i18n/strings';
import AddIcon from '@mui/icons-material/Add';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

interface AppHeaderProps {
  activeName: string;
  mode: 'light' | 'dark';
  onThemeToggle: () => void;
  onSidebarOpen: () => void;
  onFileInputClick: () => void;
  onHelpClick: () => void;
}

export function AppHeader({
  activeName,
  mode,
  onThemeToggle,
  onSidebarOpen,
  onFileInputClick,
  onHelpClick,
}: AppHeaderProps) {
  return (
    <AppBar position='fixed' color='default' enableColorOnDark>
      <StyledToolbar>
        {/* Бургер для сайдбара на узких экранах */}
        <MobileMenuButton
          onClick={onSidebarOpen}
          aria-label='Открыть список наборов'
          edge='start'
        >
          <MenuIcon />
        </MobileMenuButton>

        {/* Левая часть: название приложения + выбранный тест */}
        <AppTitleContainer>
          <AppTitle variant='h6'>{strings.appTitle}</AppTitle>

          {activeName && (
            <Tooltip title={activeName} enterDelay={500}>
              <ActiveDatasetName
                variant='body2'
                color='text.secondary'
                aria-label={`Выбранный набор: ${activeName}`}
              >
                {activeName}
              </ActiveDatasetName>
            </Tooltip>
          )}
        </AppTitleContainer>

        {/* Правая часть: действия */}
        <AddButton
          startIcon={<AddIcon />}
          variant='contained'
          onClick={onFileInputClick}
        >
          {strings.addDataset}
        </AddButton>

        <IconButton onClick={onThemeToggle} aria-label='Переключить тему'>
          {mode === 'light' ? <Brightness4Icon /> : <Brightness7Icon />}
        </IconButton>

        <IconButton aria-label={strings.help} onClick={onHelpClick}>
          <HelpOutlineIcon />
        </IconButton>
      </StyledToolbar>
    </AppBar>
  );
}
