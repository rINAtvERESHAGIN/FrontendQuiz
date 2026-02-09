import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';
import { makeTabFromDataset } from '@renderer/context/AppState';
import { useAppState } from '@renderer/context/useAppState';
import { Dataset } from './UploadFiles/models/schema';
import * as storage from '../shared/utils/storage';

export function ConflictDialog() {
  const { state, dispatch } = useAppState();
  const pending = state.pendingConflict;
  if (!pending) return null;
  const existing = state.tabs[pending.existingIndex];

  const handleReplace = () => {
    // Готовим новую вкладку
    const newTab = makeTabFromDataset(pending.incoming);

    // Сохраняем новый датасет и обновляем реестр (замещаем старую запись)
    const base = storage.keyBase(newTab.id, newTab.version, newTab.hash);
    storage.writeJSON(storage.kDataset(base), pending.incoming);
    const reg = storage.readRegistry();
    const filtered = reg.filter(
      r =>
        !(
          r.id === existing.id &&
          String(r.version) === String(existing.version) &&
          r.hash === existing.hash
        )
    );
    storage.writeRegistry([
      {
        id: newTab.id,
        version: newTab.version,
        hash: newTab.hash,
        name: newTab.title,
      },
      ...filtered,
    ]);

    // Обновляем состояние вкладок
    dispatch({ type: 'RESOLVE_CONFLICT' });
    dispatch({ type: 'CLOSE_TAB', index: pending.existingIndex });
    dispatch({ type: 'ADD_TAB', tab: newTab });
  };

  const handleAddCopy = () => {
    const copy: Dataset = {
      ...pending.incoming,
      id: `${pending.incoming.id}@${pending.incoming.version}`,
    };
    const tab = makeTabFromDataset(copy);

    // Сохраняем копию датасета и дописываем в реестр, если записи ещё нет
    const base = storage.keyBase(tab.id, tab.version, tab.hash);
    storage.writeJSON(storage.kDataset(base), copy);
    const reg = storage.readRegistry();
    const exists = reg.find(
      r =>
        r.id === tab.id &&
        String(r.version) === String(tab.version) &&
        r.hash === tab.hash
    );
    storage.writeRegistry(
      exists
        ? reg
        : [
            {
              id: tab.id,
              version: tab.version,
              hash: tab.hash,
              name: tab.title,
            },
            ...reg,
          ]
    );

    // Добавляем вкладку
    dispatch({ type: 'ADD_TAB', tab });
    dispatch({ type: 'RESOLVE_CONFLICT' });
  };

  const title =
    pending.type === 'version'
      ? strings.replaceVersionTitle
      : strings.updateRevisionTitle;
  const desc =
    pending.type === 'version'
      ? strings.replaceVersionDesc.replace('{id}', existing.id)
      : strings.updateRevisionDesc;

  return (
    <Dialog
      open
      onClose={() => dispatch({ type: 'RESOLVE_CONFLICT' })}
      aria-labelledby='conflict-title'
    >
      <DialogTitle id='conflict-title'>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{desc}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleReplace} color='error' variant='contained'>
          {strings.replace}
        </Button>
        <Button onClick={handleAddCopy} variant='outlined'>
          {strings.addCopy
            .replace('{id}', String(pending.incoming.id))
            .replace('{version}', String(pending.incoming.version))}
        </Button>
        <Button onClick={() => dispatch({ type: 'RESOLVE_CONFLICT' })}>
          {'Отмена'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
