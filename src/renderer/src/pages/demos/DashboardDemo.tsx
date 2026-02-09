import { useEffect } from 'react';

import { Dashboard, TabItem } from '../Dashboard';

import { useAppState } from '@/context/useAppState';

export const Demo = function () {
  const { state, dispatch } = useAppState();
  useEffect(() => {
    console.log(state);
  }, [state]);

  const tabs: TabItem[] = [
    {
      id: 'react_basic',
      title: 'React: Базовый тест',
      version: '1.0.0',
      hash: 'abc123def456',
      dataset: { questions: new Array(12).fill(null) },
      answers: { q1: ['a'], q2: ['b', 'c'], q3: ['d'] },
      attempt: {
        started: true,
        finished: false,
        success: null,
        attemptsCount: 1,
      },
      history: [],
      status: 'in-progress',
    },
    {
      id: 'ts_advanced',
      title: 'TypeScript: Продвинутый',
      version: '2.1.0',
      hash: '9876543210fedcba',
      dataset: { questions: new Array(20).fill(null) },
      answers: {},
      attempt: {
        started: false,
        finished: false,
        success: null,
        attemptsCount: 0,
      },
      history: [],
      status: 'not-started',
    },
    {
      id: 'algo_ds',
      title: 'Алгоритмы и структуры данных',
      version: '0.9.5',
      hash: 'feedfacec0ffee01',
      dataset: {},
      answers: { a1: ['x'], a2: ['y'] },
      attempt: {
        started: true,
        finished: true,
        success: false,
        attemptsCount: 2,
      },
      history: [],
      status: 'finished',
    },
  ];

  return <Dashboard tabs={state.tabs} />;
};
