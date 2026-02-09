import { useMediaQuery } from '@mui/material';
import { useTheme as useMuiTheme } from '@mui/material/styles';
import { makeTabFromDataset } from '@renderer/context/AppState';
import { useAppState } from '@renderer/context/useAppState';
import {
  Dataset,
  validateAndNormalizeDataset,
} from '@renderer/features/UploadFiles/models/schema';
import { useEffect, useRef, useState } from 'react';
import { hashObject } from '../utils/hash';
import * as storage from '../utils/storage';

export function useAppLogic() {
  const { state, dispatch } = useAppState();
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  // === ВОССТАНОВЛЕНИЕ вкладок при старте из localStorage ===
  useEffect(() => {
    if (state.tabs.length > 0) return;
    const reg = storage.readRegistry();
    if (reg.length === 0) return;

    for (const r of reg) {
      const base = storage.keyBase(r.id, r.version, r.hash);
      const saved = storage.readJSON<Dataset>(storage.kDataset(base));
      if (!saved) continue;
      const tab = makeTabFromDataset(saved);
      dispatch({ type: 'ADD_TAB', tab });
    }

    const idx = storage.readJSON<number>(storage.K_ACTIVE_INDEX);
    if (typeof idx === 'number') {
      setTimeout(
        () =>
          dispatch({
            type: 'SELECT_TAB',
            index: Math.max(0, Math.min(idx, reg.length - 1)),
          }),
        0
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // === Сохраняем активную вкладку ===
  useEffect(() => {
    if (state.activeIndex !== null) {
      storage.writeJSON(storage.K_ACTIVE_INDEX, state.activeIndex);
    }
  }, [state.activeIndex]);

  // === Предупреждение при незавершённой попытке ===
  useEffect(() => {
    const hasUnfinished = state.tabs.some(
      t => t.attempt.started && !t.attempt.finished
    );

    const handler = (e: BeforeUnloadEvent) => {
      if (hasUnfinished) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [state.tabs]);

  // === Импорт JSON-файлов ===
  const handleFiles = async (files: File[]) => {
    for (const f of files) {
      try {
        const text = await f.text();
        const rawData = JSON.parse(text);
        const datasets = Array.isArray(rawData) ? rawData : [rawData];

        for (const rawDataset of datasets) {
          try {
            // Валидация и нормализация с новой схемой
            const ds = validateAndNormalizeDataset(rawDataset);
            const withHash: Dataset = {
              ...ds,
              hash: hashObject({
                id: ds.id,
                version: ds.version,
                questions: ds.questions,
              }),
            };

            const existingIndex = state.tabs.findIndex(
              t => t.id === withHash.id
            );

            if (existingIndex >= 0) {
              const existing = state.tabs[existingIndex];
              if (String(existing.version) === String(withHash.version)) {
                if (existing.hash !== withHash.hash) {
                  dispatch({
                    type: 'QUEUE_CONFLICT',
                    payload: {
                      type: 'revision',
                      existingIndex,
                      incoming: withHash,
                    },
                  });
                  continue;
                } else {
                  setSnackbar(strings.alreadyAdded);
                  continue;
                }
              } else {
                dispatch({
                  type: 'QUEUE_CONFLICT',
                  payload: {
                    type: 'version',
                    existingIndex,
                    incoming: withHash,
                  },
                });
                continue;
              }
            }

            // 1) Добавляем вкладку
            const tab = makeTabFromDataset(withHash);
            dispatch({ type: 'ADD_TAB', tab });

            // 2) Сохраняем датасет и обновляем реестр
            const base = storage.keyBase(tab.id, tab.version, tab.hash);
            storage.writeJSON(storage.kDataset(base), withHash);
            const reg = storage.readRegistry();
            const exists = reg.find(
              r =>
                r.id === tab.id &&
                String(r.version) === String(tab.version) &&
                r.hash === tab.hash
            );
            const next = exists
              ? reg
              : [
                  {
                    id: tab.id,
                    version: tab.version,
                    hash: tab.hash,
                    name: tab.title,
                  },
                  ...reg,
                ];
            storage.writeRegistry(next);
          } catch (e: any) {
            console.error(e);
            const msg = e.message?.includes('Ошибка в наборе')
              ? e.message
              : strings.invalidJson;
            setSnackbar(msg);
          }
        }
      } catch (e: any) {
        const msg = e.message?.includes('Ошибка в наборе')
          ? e.message
          : strings.invalidJson;
        setSnackbar(msg);
      }
    }
  };

  // === Обработчики событий ===
  const handleSidebarOpen = () => setSidebarOpen(true);
  const handleSidebarClose = () => setSidebarOpen(false);
  const handleSnackbarClose = () => setSnackbar(null);
  const handleFileInputClick = () => fileInputRef.current?.click();
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    handleFiles(files);
    e.currentTarget.value = '';
  };
  const handleHelpClick = () => {
    alert(
      'Загрузите JSON-файл с набором вопросов. Для успеха — все ответы должны быть верными в одной попытке.'
    );
  };

  // === Адаптивность ===
  const muiTheme = useMuiTheme();
  const downMd = useMediaQuery(muiTheme.breakpoints.down('md'));

  // === Вычисляемые значения ===
  const activeTab =
    state.activeIndex !== null ? state.tabs[state.activeIndex] : null;
  const activeName = activeTab?.title ?? '';

  return {
    // Состояние
    state,
    snackbar,
    sidebarOpen,
    fileInputRef,
    activeName,
    downMd,

    // Обработчики
    handleSidebarOpen,
    handleSidebarClose,
    handleSnackbarClose,
    handleFileInputClick,
    handleFileChange,
    handleFiles,
    handleHelpClick,
  };
}
