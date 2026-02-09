import {
  Dataset,
  AnswersMap,
  Question,
} from '@renderer/features/UploadFiles/models/schema';
import { hashObject } from '@renderer/shared/utils/hash';
import React, { createContext, useMemo, useReducer } from 'react';
// import * as storage from '@/shared/utils/storage';
import * as storage from '../shared/utils/storage';

export type DatasetTab = {
  id: string;
  title: string;
  version: string | number;
  hash: string;
  dataset: Dataset;
  answers: AnswersMap;
  attempt: storage.AttemptState;
  history: storage.AttemptHistoryItem[];
  status: 'not-started' | 'in-progress' | 'passed' | 'failed';
};

type State = {
  tabs: DatasetTab[];
  activeIndex: number | null;
  themeMode: 'light' | 'dark';
  primaryColor?: string;
  pendingConflict: null | {
    type: 'version' | 'revision';
    existingIndex: number;
    incoming: Dataset;
  };
};

type Action =
  | { type: 'ADD_TAB'; tab: DatasetTab }
  | { type: 'CLOSE_TAB'; index: number }
  | { type: 'SELECT_TAB'; index: number }
  | {
      type: 'UPDATE_ANSWER';
      index: number;
      qId: string | number;
      selected: (string | number)[];
    }
  | { type: 'RESET_ANSWERS'; index: number }
  | {
      type: 'FINISH_ATTEMPT';
      index: number;
      wrongIds: (string | number)[];
      total: number;
    }
  | { type: 'START_NEW_ATTEMPT'; index: number }
  | { type: 'SET_THEME'; mode: 'light' | 'dark'; primaryColor?: string }
  | { type: 'QUEUE_CONFLICT'; payload: State['pendingConflict'] }
  | { type: 'RESOLVE_CONFLICT' };

export const AppStateContext = createContext<{
  state: State;
  dispatch: React.Dispatch<Action>;
} | null>(null);

function deriveStatus(tab: DatasetTab): DatasetTab['status'] {
  if (tab.attempt.finished && tab.attempt.success) return 'passed';
  if (tab.attempt.finished && tab.attempt.success === false) return 'failed';
  const answered = Object.keys(tab.answers).length;
  return answered > 0 ? 'in-progress' : 'not-started';
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_TAB': {
      const tabs = [...state.tabs, action.tab];
      return { ...state, tabs, activeIndex: tabs.length - 1 };
    }
    case 'CLOSE_TAB': {
      const tabs = state.tabs.slice();
      const [removed] = tabs.splice(action.index, 1);
      const activeIndex = tabs.length
        ? Math.min(action.index, tabs.length - 1)
        : null;
      // — опционально: убираем вкладку из реестра, чтобы она не возвращалась после перезагрузки
      if (removed) {
        const reg = storage.readRegistry();
        const next = reg.filter(
          r =>
            !(
              r.id === removed.id &&
              String(r.version) === String(removed.version) &&
              r.hash === removed.hash
            )
        );
        storage.writeRegistry(next);
      }
      return { ...state, tabs, activeIndex };
    }
    case 'SELECT_TAB': {
      return { ...state, activeIndex: action.index };
    }
    case 'UPDATE_ANSWER': {
      const tabs = state.tabs.slice();
      const t = { ...tabs[action.index] };
      const answers = {
        ...t.answers,
        [String(action.qId)]: action.selected.map(String),
      };
      t.answers = answers;
      t.attempt = { ...t.attempt, started: true };
      t.status = deriveStatus(t);
      tabs[action.index] = t;
      const base = storage.keyBase(t.id, t.version, t.hash);
      storage.writeJSON(storage.kAnswers(base), answers);
      storage.writeJSON(storage.kAttempt(base), t.attempt);
      return { ...state, tabs };
    }
    case 'RESET_ANSWERS': {
      const tabs = state.tabs.slice();
      const t = { ...tabs[action.index] };
      t.answers = {};
      t.attempt = {
        started: false,
        finished: false,
        success: null,
        attemptsCount: t.attempt.attemptsCount ?? 0,
      };
      t.status = deriveStatus(t);
      tabs[action.index] = t;
      const base = storage.keyBase(t.id, t.version, t.hash);
      storage.writeJSON(storage.kAnswers(base), t.answers);
      storage.writeJSON(storage.kAttempt(base), t.attempt);
      return { ...state, tabs };
    }
    case 'FINISH_ATTEMPT': {
      const tabs = state.tabs.slice();
      const t = { ...tabs[action.index] };
      const success = action.wrongIds.length === 0;
      const attemptsCount = (t.attempt.attemptsCount ?? 0) + 1;
      t.attempt = {
        started: true,
        finished: true,
        success,
        attemptsCount,
        lastFinishedAt: Date.now(),
      };
      const historyItem: storage.AttemptHistoryItem = {
        timestamp: Date.now(),
        success,
        wrongCount: action.wrongIds.length,
        total: action.total,
      };
      const history = [historyItem, ...t.history].slice(0, 10);
      t.history = history;
      t.status = deriveStatus(t);
      tabs[action.index] = t;
      const base = storage.keyBase(t.id, t.version, t.hash);
      storage.writeJSON(storage.kAttempt(base), t.attempt);
      storage.writeJSON(storage.kHistory(base), history);
      return { ...state, tabs };
    }
    case 'START_NEW_ATTEMPT': {
      const tabs = state.tabs.slice();
      const t = { ...tabs[action.index] };
      const attemptsCount = t.attempt.attemptsCount ?? 0;
      t.answers = {};
      t.attempt = {
        started: false,
        finished: false,
        success: null,
        attemptsCount,
      };
      t.status = deriveStatus(t);
      tabs[action.index] = t;
      const base = storage.keyBase(t.id, t.version, t.hash);
      storage.writeJSON(storage.kAnswers(base), t.answers);
      storage.writeJSON(storage.kAttempt(base), t.attempt);
      return { ...state, tabs };
    }
    case 'SET_THEME': {
      return {
        ...state,
        themeMode: action.mode,
        primaryColor: action.primaryColor,
      };
    }
    case 'QUEUE_CONFLICT': {
      return { ...state, pendingConflict: action.payload };
    }
    case 'RESOLVE_CONFLICT': {
      return { ...state, pendingConflict: null };
    }
    default:
      return state;
  }
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    tabs: [],
    activeIndex: null,
    themeMode: 'light',
    pendingConflict: null,
  });
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

// Создание вкладки из датасета + восстановление сохранённого состояния
export function makeTabFromDataset(ds: Dataset): DatasetTab {
  const hash =
    ds.hash ??
    hashObject({ id: ds.id, version: ds.version, questions: ds.questions });
  const base = storage.keyBase(ds.id, ds.version, hash);
  const answers = storage.readJSON<AnswersMap>(storage.kAnswers(base)) ?? {};
  const attempt = storage.readJSON<storage.AttemptState>(
    storage.kAttempt(base)
  ) ?? {
    started: false,
    finished: false,
    success: null,
    attemptsCount: 0,
  };
  const history =
    storage.readJSON<storage.AttemptHistoryItem[]>(storage.kHistory(base)) ??
    [];
  const tab: DatasetTab = {
    id: String(ds.id),
    title: ds.title || ds.name || ds.id,
    version: ds.version,
    hash,
    dataset: ds,
    answers,
    attempt,
    history,
    status: 'not-started',
  };
  tab.status = deriveStatus(tab);
  return tab;
}

// Вспомогательные функции проверки ответов
export function isQuestionAnswered(q: Question, selected?: string[]): boolean {
  if (!selected) return false;
  return selected.length > 0;
}

export function isQuestionCorrect(
  q: Question,
  selected: string[] | undefined
): boolean {
  const correct = q.options
    .filter(o => o.correct)
    .map(o => String(o.id))
    .sort();
  const picked = (selected ?? []).map(String).sort();
  if (q.type === 'single') {
    return picked.length === 1 && picked[0] === correct[0];
  }
  if (correct.length === 0) return false;
  if (picked.length !== correct.length) return false;
  return picked.every((p, i) => p === correct[i]);
}
