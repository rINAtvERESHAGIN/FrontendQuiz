import { Snackbar } from '@mui/material';
import { useThemeController } from '@renderer/context/ThemeController';
import { AppContent } from '@renderer/entities/AppContent';
import { AppHeader } from '@renderer/entities/AppHeader';
import { ConflictDialog } from '@renderer/features/ConflictDialog';
import { useAppLogic } from '@renderer/shared/hooks/useAppLogic';

export function InnerApp() {
  const {
    state,
    snackbar,
    sidebarOpen,
    fileInputRef,
    activeName,
    handleSidebarOpen,
    handleSidebarClose,
    handleSnackbarClose,
    handleFileInputClick,
    handleFileChange,
    handleFiles,
    handleHelpClick,
  } = useAppLogic();

  const { mode, toggleTheme } = useThemeController();

  return (
    <>
      {/* Скрытый input для файлов */}
      <input
        ref={fileInputRef}
        type='file'
        accept='application/json'
        hidden
        multiple
        onChange={handleFileChange}
      />

      {/* Заголовок приложения */}
      <AppHeader
        activeName={activeName}
        mode={mode}
        onThemeToggle={toggleTheme}
        onSidebarOpen={handleSidebarOpen}
        onFileInputClick={handleFileInputClick}
        onHelpClick={handleHelpClick}
      />

      {/* Основной контент */}
      <AppContent
        sidebarOpen={sidebarOpen}
        activeIndex={state.activeIndex}
        onSidebarClose={handleSidebarClose}
        onFiles={files => handleFiles(files)}
      />

      {/* Диалоги и уведомления */}
      <ConflictDialog />
      <Snackbar
        open={!!snackbar}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        message={snackbar ?? ''}
      />
    </>
  );
}
