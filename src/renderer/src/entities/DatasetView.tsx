import {
  Box,
  Snackbar,
  Alert,
  Stack,
  Typography,
  Divider,
  Paper,
  Button,
  Chip,
} from '@mui/material';
import { format } from 'date-fns';
import { useMemo, useRef, useState } from 'react';
import { List, useDynamicRowHeight } from 'react-window';
import { ru as strings } from '../shared/i18n/strings';
import { QuestionCard } from '../components/QuestionCard';
import { StatusBar } from '../components/StatusBar';
import { ChipLike } from './ChipLike';
import { isQuestionAnswered, isQuestionCorrect } from '../context/AppState';
import { useAppState } from '../context/useAppState';

export function DatasetView({ index }: { index: number }) {
  const { state, dispatch } = useAppState();
  const tab = state.tabs[index];
  const [snackbar, setSnackbar] = useState<string | null>(null);

  // локальные наборы используются только ДО завершения — подсветить сразу после клика "Завершить"
  const [localUnanswered, setLocalUnanswered] = useState<Set<string>>(
    new Set()
  );
  const [localWrong, setLocalWrong] = useState<Set<string>>(new Set());

  // flash-токены: при клике по чипу повышаем счетчик для нужного вопроса -> карточка проигрывает анимацию
  const [flashTokens, setFlashTokens] = useState<Record<string, number>>({});

  const listRef = useRef(null);

  const ds = tab.dataset;
  const total = ds.questions.length;
  const answeredCount = Object.keys(tab.answers).filter(
    k => (tab.answers as any)[k]?.length
  ).length;
  const finished = tab.attempt.finished;
  const locked = tab.attempt.finished && !!tab.attempt.success;

  const indexById = useMemo(() => {
    const m = new Map<string, number>();
    ds.questions.forEach((q, i) => m.set(String(q.id), i));
    return m;
  }, [ds.questions]);

  const derivedSets = useMemo(() => {
    if (!finished) return { wrong: localWrong, unanswered: localUnanswered };
    const wrong = new Set<string>();
    const unanswered = new Set<string>();
    for (const q of ds.questions) {
      const sel = tab.answers[String(q.id)];
      if (!isQuestionAnswered(q, sel)) {
        unanswered.add(String(q.id));
      } else if (!isQuestionCorrect(q, sel)) {
        wrong.add(String(q.id));
      }
    }
    return { wrong, unanswered };
  }, [finished, ds.questions, tab.answers, localWrong, localUnanswered]);

  const onFinish = () => {
    const unans = new Set<string>();
    const wrongs = new Set<string>();
    for (const q of ds.questions) {
      const sel = tab.answers[String(q.id)];
      if (!isQuestionAnswered(q, sel)) unans.add(String(q.id));
      else if (!isQuestionCorrect(q, sel)) wrongs.add(String(q.id));
    }
    setLocalUnanswered(unans);
    setLocalWrong(wrongs);

    if (unans.size > 0) {
      setSnackbar(strings.notAllAnswered);
      return;
    }
    dispatch({
      type: 'FINISH_ATTEMPT',
      index,
      wrongIds: Array.from(wrongs),
      total,
    });
    setSnackbar(wrongs.size > 0 ? strings.attemptFailed : strings.testPassed);
  };

  const onReset = () => {
    dispatch({ type: 'RESET_ANSWERS', index });
    setLocalUnanswered(new Set());
    setLocalWrong(new Set());
    setFlashTokens({});
  };

  const onNewAttempt = () => {
    dispatch({ type: 'START_NEW_ATTEMPT', index });
    setLocalUnanswered(new Set());
    setLocalWrong(new Set());
    setFlashTokens({});
  };

  // live-summary для screen reader после завершения
  const liveSummary =
    finished &&
    `Итог: верно ${total - derivedSets.wrong.size - derivedSets.unanswered.size}, неверно ${derivedSets.wrong.size}, неотвечено ${derivedSets.unanswered.size}`;

  // прокрутка к вопросу + мигание
  const scrollToQuestion = (qid: string) => {
    const idx = indexById.get(qid);
    if (idx == null) return;
    listRef.current?.scrollToItem(idx, 'center');
    setFlashTokens(prev => ({ ...prev, [qid]: (prev[qid] ?? 0) + 1 }));
  };

  const rowHeight = useDynamicRowHeight({
    defaultRowHeight: 50,
  });

  const rowProps = useMemo(() => {
    console.log('', localWrong);
    if (ds.questions.length > 0) {
      return ds.questions.map((q, i) => {
        const qid = String(q.id);
        const sel = tab.answers[qid] ?? [];
        const isWrongQ = derivedSets.wrong.has(qid);
        const isUnansweredQ = derivedSets.unanswered.has(qid);
        const flashKey = flashTokens[qid] ?? 0;
        return {
          question: q,
          index: i,
          selected: sel,
          locked: locked,
          finished: finished,
          showExplanationByDefault: finished && !!q.explanation,
          isWrong: isWrongQ,
          isUnanswered: isUnansweredQ,
          flashKey: flashKey,
          onChange: selected => {
            dispatch({
              type: 'UPDATE_ANSWER',
              index,
              qId: q.id,
              selected,
            });
          },
          onClear: () => {
            dispatch({
              type: 'UPDATE_ANSWER',
              index,
              qId: q.id,
              selected: [],
            });
          },
        };
      });
    }

    return [];
  }, [
    derivedSets.unanswered,
    derivedSets.wrong,
    dispatch,
    ds.questions,
    finished,
    flashTokens,
    index,
    localWrong,
    locked,
    tab.answers,
  ]);

  return (
    <Box
      sx={{
        height: 'calc(100vh - 180px)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {tab.attempt.finished && tab.attempt.success && (
        <Alert severity='success' sx={{ mb: 2 }}>
          {strings.testPassed}
        </Alert>
      )}

      <StatusBar
        answered={answeredCount}
        total={total}
        attempts={tab.attempt.attemptsCount ?? 0}
        onReset={onReset}
        onFinish={onFinish}
        disabled={locked}
      />

      <Box sx={{ flex: 1, minHeight: 200 }}>
        {ds.questions.length > 0 ? (
          <List
            rowHeight={rowHeight}
            rowCount={ds.questions.length}
            rowProps={rowProps[0]}
            rowComponent={({ index, style }) => {
              return (
                <div style={style}>
                  <QuestionCard {...rowProps[index]} />
                </div>
              );
            }}
          />
        ) : null}
      </Box>

      {/* Блок ссылок на неверные вопросы (после сдачи) */}
      {finished && derivedSets.wrong.size > 0 && (
        <Paper variant='outlined' sx={{ p: 2, mt: 2 }}>
          <Typography variant='subtitle1' sx={{ mb: 1 }}>
            Неверные вопросы
          </Typography>
          <Stack direction='row' spacing={1} sx={{ flexWrap: 'wrap' }}>
            {Array.from(derivedSets.wrong).map(qid => {
              const idx = indexById.get(qid) ?? 0;
              return (
                <Chip
                  key={qid}
                  color='error'
                  variant='outlined'
                  clickable
                  label={`№ ${idx + 1}`}
                  onClick={() => scrollToQuestion(qid)}
                  aria-label={`Перейти к вопросу номер ${idx + 1}`}
                />
              );
            })}
          </Stack>
        </Paper>
      )}

      <Paper variant='outlined' sx={{ p: 2, mt: 2 }}>
        <Typography variant='subtitle1'>{strings.history}</Typography>
        <Divider sx={{ my: 1 }} />
        <Stack direction='row' spacing={2} sx={{ flexWrap: 'wrap' }}>
          {tab.history.length === 0 && (
            <Typography variant='body2'>Пока пусто</Typography>
          )}
          {tab.history.map((h, idx) => (
            <ChipLike
              key={idx}
              success={h.success}
              text={`${format(h.timestamp, 'yyyy-MM-dd HH:mm')} • ${h.success ? 'успех' : 'ошибка'} (${h.wrongCount}/${h.total})`}
            />
          ))}
        </Stack>
        {tab.attempt.finished && !tab.attempt.success && (
          <Button sx={{ mt: 1 }} variant='contained' onClick={onNewAttempt}>
            {strings.newAttempt}
          </Button>
        )}
      </Paper>

      {/* live region для скринридеров */}
      {finished && (
        <Box
          aria-live='polite'
          sx={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
        >
          {liveSummary}
        </Box>
      )}

      <Snackbar
        open={!!snackbar}
        autoHideDuration={3000}
        onClose={() => setSnackbar(null)}
        message={snackbar ?? ''}
      />
    </Box>
  );
}
