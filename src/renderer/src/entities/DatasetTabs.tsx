import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import ErrorIcon from '@mui/icons-material/Error';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { Tabs, Tab, Tooltip, Box } from '@mui/material';
import React from 'react';

import { useAppState } from '@/context/useAppState';

export function DatasetTabs() {
  const { state, dispatch } = useAppState();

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

  return (
    <Tabs
      value={state.activeIndex ?? false}
      onChange={(_, idx) => dispatch({ type: 'SELECT_TAB', index: idx })}
      variant='scrollable'
      scrollButtons='auto'
      aria-label='Наборы тестов'
    >
      {state.tabs.map((t, i) => {
        const fullLabel = t.title;
        const statusIcon = iconForStatus(t.status);

        const CloseSpan = (
          <Tooltip title='Закрыть вкладку'>
            <Box
              component='span'
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                ml: 1,
                p: 0.5,
                borderRadius: 1,
                cursor: 'pointer',
                '&:hover': { backgroundColor: 'action.hover' }, // ← фикс
              }}
              onClick={e => {
                e.stopPropagation();
                const unfinished = t.attempt.started && !t.attempt.finished;
                if (
                  !unfinished ||
                  confirm('У этой вкладки есть незавершённая попытка. Закрыть?')
                ) {
                  dispatch({ type: 'CLOSE_TAB', index: i });
                }
              }}
              aria-label='Закрыть вкладку'
            >
              <CloseIcon fontSize='small' />
            </Box>
          </Tooltip>
        );

        return (
          <Tab
            key={`${t.id}:${t.version}:${t.hash}`}
            aria-label={`${fullLabel} — статус: ${statusAria(t.status)}`}
            label={
              <Tooltip title={fullLabel} enterDelay={500}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    maxWidth: 260,
                  }}
                >
                  <Box
                    sx={{
                      flex: '0 0 auto',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {statusIcon}
                  </Box>
                  <Box
                    sx={{
                      flex: '1 1 auto',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {fullLabel}
                  </Box>
                  {CloseSpan}
                </Box>
              </Tooltip>
            }
          />
        );
      })}
    </Tabs>
  );
}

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
