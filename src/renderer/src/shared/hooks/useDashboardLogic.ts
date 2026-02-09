import { makeTabFromDataset } from '@renderer/context/AppState';
import { useAppState } from '@renderer/context/useAppState';
import { Dataset } from '@renderer/features/UploadFiles/models/schema';
import { useEffect, useState } from 'react';
import * as storage from '../utils/storage';

export const useDashboardLogic = () => {
  const { state, dispatch } = useAppState();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (state.tabs.length > 0) return;
    setLoading(true);

    const reg = storage.readRegistry();
    if (reg.length === 0) return;

    for (const r of reg) {
      const base = storage.keyBase(r.id, r.version, r.hash);
      const saved = storage.readJSON<Dataset>(storage.kDataset(base));
      if (!saved) continue;
      const tab = makeTabFromDataset(saved);
      dispatch({ type: 'ADD_TAB', tab });
      setLoading(false);
    }
  }, []);

  const handleOnStartTest = (id: string) => {
    console.log(id, 'handleOnStartTest');
  };

  return {
    tabs: state.tabs,
    loading,
    onStartTest: handleOnStartTest,
  };
};
