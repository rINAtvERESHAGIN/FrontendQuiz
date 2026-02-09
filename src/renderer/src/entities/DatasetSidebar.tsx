import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import ErrorIcon from '@mui/icons-material/Error';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { useAppState } from '../context/useAppState';
import {
  Box,
  Drawer,
  Toolbar,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  Divider,
  useTheme,
  useMediaQuery,
} from '@mui/material';

const SIDEBAR_WIDTH = 600;

export function DatasetSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state, dispatch } = useAppState();
  const theme = useTheme();
  const downMd = useMediaQuery(theme.breakpoints.down('md'));

  const iconForStatus = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircleIcon fontSize='small' color='success' />;
      case 'failed':
        return <ErrorIcon fontSize='small' color='error' />;
      case 'in-progress':
        return <FiberManualRecordIcon fontSize='small' color='warning' />;
      default:
        return <HourglassEmptyIcon fontSize='small' />;
    }
  };

  const drawerContent = (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/* Spacer под AppBar */}
      <Toolbar />
      <Box sx={{ px: 2, py: 1 }}>
        <Typography variant='overline' color='text.secondary'>
          Наборы тестов
        </Typography>
      </Box>
      <Divider />
      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        <List disablePadding>
          {state.tabs.map((t, i) => {
            const fullLabel = t.title || t.id || 'Без названия';
            const statusIcon = iconForStatus(t.status);
            const selected = state.activeIndex === i;

            return (
              <ListItem key={`${t.id}:${t.version}:${t.hash}`} disablePadding>
                <ListItemButton
                  selected={selected}
                  onClick={() => {
                    dispatch({ type: 'SELECT_TAB', index: i });
                    if (downMd) onClose();
                  }}
                  aria-label={`${fullLabel} — статус: ${statusAria(t.status)}`}
                  sx={{
                    gap: 1,
                    alignItems: 'center',
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 28 }}>
                    {statusIcon}
                  </ListItemIcon>

                  {/* Текст: усечение + tooltip на hover/focus */}
                  <Tooltip title={fullLabel} enterDelay={500}>
                    <ListItemText
                      primary={
                        <Box
                          component='span'
                          sx={{
                            display: 'inline-block',
                            maxWidth: SIDEBAR_WIDTH - 28 - 32 - 28, // иконка + внутренние отступы + «крестик»
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {fullLabel}
                        </Box>
                      }
                      primaryTypographyProps={{ noWrap: true }}
                    />
                  </Tooltip>

                  {/* «Крестик» как span, без вложенной кнопки */}
                  <Tooltip title='Закрыть набор'>
                    <Box
                      component='span'
                      role='button'
                      tabIndex={0}
                      onClick={e => {
                        e.stopPropagation();
                        const unfinished =
                          t.attempt.started && !t.attempt.finished;
                        if (
                          !unfinished ||
                          confirm(
                            'У этой вкладки есть незавершённая попытка. Закрыть?'
                          )
                        ) {
                          dispatch({ type: 'CLOSE_TAB', index: i });
                        }
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          const unfinished =
                            t.attempt.started && !t.attempt.finished;
                          if (
                            !unfinished ||
                            confirm(
                              'У этой вкладки есть незавершённая попытка. Закрыть?'
                            )
                          ) {
                            dispatch({ type: 'CLOSE_TAB', index: i });
                          }
                        }
                      }}
                      aria-label='Закрыть набор'
                      sx={{
                        ml: 1,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        p: 0.5,
                        borderRadius: 1,
                        cursor: 'pointer',
                        '&:hover': { backgroundColor: 'action.hover' },
                      }}
                    >
                      <CloseIcon fontSize='small' />
                    </Box>
                  </Tooltip>
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Box>
  );

  // permanent на ≥md, temporary на <md
  return downMd ? (
    <Drawer
      variant='temporary'
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH },
      }}
      style={{ zIndex: 100 }}
    >
      {drawerContent}
    </Drawer>
  ) : (
    <Drawer
      variant='permanent'
      open
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, boxSizing: 'border-box' },
      }}
      style={{ zIndex: 100 }}
    >
      {drawerContent}
    </Drawer>
  );
}

export const SIDEBAR_WIDTH_CONST = SIDEBAR_WIDTH;

function statusAria(s: string) {
  switch (s) {
    case 'passed':
      return 'пройден';
    case 'failed':
      return 'последняя попытка неудачна';
    case 'in-progress':
      return 'в процессе';
    default:
      return 'не начато';
  }
}
