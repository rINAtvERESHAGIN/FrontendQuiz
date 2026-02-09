import {
  Card,
  CardContent,
  CardActions,
  Button,
  Typography,
  Chip,
  Grid, // MUI v7 uses Grid v2 alias
  Stack,
  Divider,
  Tooltip,
  LinearProgress,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Badge,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Play, PlayCircle, Eye, RotateCcw, Search, Filter } from 'lucide-react';
import { useMemo, useState, useCallback, useEffect } from 'react';

// =====================
// Типы данных
// =====================
export type AttemptStatus = 'not-started' | 'in-progress' | 'finished';

export interface AttemptInfo {
  started: boolean;
  finished: boolean;
  success: boolean | null;
  attemptsCount: number;
}

export interface TabItem {
  id: string;
  title: string;
  version: string;
  hash: string;
  dataset?: { questions?: unknown[] } | Record<string, unknown>;
  answers?: Record<string, string[]>;
  attempt: AttemptInfo;
  history: unknown[];
  status: 'not-started' | 'in-progress' | 'finished' | string;
}

export interface DashboardProps {
  tabs: TabItem[];
  onOpenTab?: (tabId: string) => void;
  onStartAttempt?: (tabId: string) => void;
  onContinueAttempt?: (tabId: string) => void;
  onResetAttempt?: (tabId: string) => void;
}

// =====================
// Вспомогательные функции
// =====================
const getAnsweredCount = function (answers?: Record<string, string[]>) {
  if (!answers) return 0;
  return Object.keys(answers).length;
};

const getQuestionsCount = function (dataset?: TabItem['dataset']) {
  const q = (dataset as any)?.questions;
  if (Array.isArray(q)) return q.length as number;
  return undefined;
};

const getProgress = function (
  answers?: Record<string, string[]>,
  dataset?: TabItem['dataset']
) {
  const total = getQuestionsCount(dataset);
  const answered = getAnsweredCount(answers);
  if (!total || total === 0) return undefined;
  const pct = Math.round((answered / total) * 100);
  return Math.max(0, Math.min(100, pct));
};

const statusColor = function (
  status: string
):
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'error'
  | 'info'
  | 'warning' {
  switch (status) {
    case 'finished':
      return 'success';
    case 'in-progress':
      return 'warning';
    case 'not-started':
      return 'info';
    default:
      return 'default';
  }
};

const attemptLabel = function (attempt: AttemptInfo) {
  if (attempt.finished) {
    if (attempt.success === true) return 'Пройдено';
    if (attempt.success === false) return 'Завершено (неуспех)';
    return 'Завершено';
  }
  if (attempt.started) return 'В процессе';
  return 'Не начато';
};

// =====================
// Стили (без sx)
// =====================
const PageRoot = styled('div')(({ theme }) => ({
  padding: theme.spacing(3),
  maxWidth: 1280,
  margin: '0 auto',
}));

const Header = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: theme.spacing(2.5),
  gap: theme.spacing(2),
}));

const ActionsRow = styled(Stack)(({ theme }) => ({
  width: '100%',
}));

const CardHeaderRow = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1.5),
}));

const MetaRow = styled(Stack)(({ theme }) => ({
  marginTop: theme.spacing(1),
}));

const ProgressWrap = styled('div')(({ theme }) => ({
  marginTop: theme.spacing(1),
}));

// =====================
// Компонент дашборда
// =====================
export const Dashboard = function ({
  tabs,
  onOpenTab,
  onStartAttempt,
  onContinueAttempt,
  onResetAttempt,
}: DashboardProps) {
  useEffect(() => {
    console.log(tabs);
  }, [tabs]);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | 'all'>('all');
  const [sortBy, setSortBy] = useState<'title' | 'status' | 'progress'>(
    'title'
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = tabs.filter(t => {
      const matchesText =
        !q || `${t.title} ${t.version}`.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
      return matchesText && matchesStatus;
    });

    const progressOf = function (t: TabItem) {
      return getProgress(t.answers, t.dataset) ?? -1;
    };

    const sorted = [...base].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'status') return a.status.localeCompare(b.status);
      return progressOf(b) - progressOf(a);
    });

    return sorted;
  }, [tabs, query, statusFilter, sortBy]);

  const handleOpen = useCallback(
    (id: string) => onOpenTab && onOpenTab(id),
    [onOpenTab]
  );
  const handleStart = useCallback(
    (id: string) => onStartAttempt && onStartAttempt(id),
    [onStartAttempt]
  );
  const handleContinue = useCallback(
    (id: string) => onContinueAttempt && onContinueAttempt(id),
    [onContinueAttempt]
  );
  const handleReset = useCallback(
    (id: string) => onResetAttempt && onResetAttempt(id),
    [onResetAttempt]
  );

  return (
    <PageRoot>
      <Header>
        <Typography variant='h4'>Тестовые модули</Typography>
        <Stack direction='row' spacing={1.5} alignItems='center'>
          <TextField
            placeholder='Поиск по названию или версии'
            value={query}
            onChange={e => setQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <Stack
                  direction='row'
                  alignItems='center'
                  style={{ paddingRight: 8 }}
                >
                  <Search size={18} />
                </Stack>
              ),
            }}
            size='small'
          />
          <FormControl size='small'>
            <InputLabel id='status-label'>Статус</InputLabel>
            <Select
              labelId='status-label'
              label='Статус'
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
              style={{ minWidth: 160 }}
            >
              <MenuItem value='all'>Все</MenuItem>
              <MenuItem value='not-started'>Не начато</MenuItem>
              <MenuItem value='in-progress'>В процессе</MenuItem>
              <MenuItem value='finished'>Завершено</MenuItem>
            </Select>
          </FormControl>
          <FormControl size='small'>
            <InputLabel id='sort-label'>Сортировка</InputLabel>
            <Select
              labelId='sort-label'
              label='Сортировка'
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              style={{ minWidth: 160 }}
            >
              <MenuItem value='title'>По названию</MenuItem>
              <MenuItem value='status'>По статусу</MenuItem>
              <MenuItem value='progress'>По прогрессу</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Header>

      <Grid container spacing={2.5}>
        {filtered.map(tab => {
          const total = getQuestionsCount(tab.dataset);
          const answered = getAnsweredCount(tab.answers);
          const progress = getProgress(tab.answers, tab.dataset);
          const canContinue = tab.attempt.started && !tab.attempt.finished;
          const canStart =
            !tab.attempt.started ||
            (tab.attempt.finished &&
              (tab.attempt.success === false || tab.attempt.success === null));

          return (
            <Grid key={tab.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Card elevation={0}>
                <CardContent>
                  <CardHeaderRow>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <Typography
                        variant='h6'
                        title={tab.title}
                        style={{ lineHeight: 1.1 }}
                      >
                        {tab.title}
                      </Typography>
                      <Chip
                        size='small'
                        label={`v${tab.version}`}
                        variant='outlined'
                      />
                    </Stack>
                    <Chip
                      size='small'
                      label={tab.status}
                      color={statusColor(tab.status)}
                    />
                  </CardHeaderRow>

                  <MetaRow direction='row' spacing={1} alignItems='center'>
                    <Tooltip title='Идентификатор набора вопросов'>
                      <Chip size='small' label={tab.id} />
                    </Tooltip>
                    <Tooltip title='Контрольная сумма/хеш'>
                      <Chip
                        size='small'
                        variant='outlined'
                        label={tab.hash.slice(0, 8)}
                      />
                    </Tooltip>
                    <Badge
                      badgeContent={tab.attempt.attemptsCount}
                      color='secondary'
                    >
                      <Chip size='small' label={attemptLabel(tab.attempt)} />
                    </Badge>
                  </MetaRow>

                  <Divider style={{ marginTop: 12, marginBottom: 12 }} />

                  <Stack spacing={1}>
                    <Typography variant='body2'>
                      Ответов: {answered}
                      {typeof total === 'number' ? ` / ${total}` : ' / N/A'}
                    </Typography>
                    {typeof progress === 'number' ? (
                      <ProgressWrap>
                        <LinearProgress
                          variant='determinate'
                          value={progress}
                        />
                        <Typography
                          variant='caption'
                          style={{ display: 'block', marginTop: 6 }}
                        >
                          {progress}%
                        </Typography>
                      </ProgressWrap>
                    ) : (
                      <Typography variant='caption' color='text.secondary'>
                        Прогресс недоступен: не удалось определить количество
                        вопросов (ожидается dataset.questions[])
                      </Typography>
                    )}
                  </Stack>
                </CardContent>

                <CardActions style={{ justifyContent: 'space-between' }}>
                  <ActionsRow direction='row' spacing={1}>
                    <Tooltip
                      title={canStart ? 'Начать попытку' : 'Открыть модуль'}
                    >
                      <span>
                        <Button
                          variant='contained'
                          startIcon={
                            canStart ? <Play size={18} /> : <Eye size={18} />
                          }
                          onClick={() =>
                            canStart ? handleStart(tab.id) : handleOpen(tab.id)
                          }
                          disabled={false}
                        >
                          {canStart ? 'Начать' : 'Открыть'}
                        </Button>
                      </span>
                    </Tooltip>

                    <Tooltip title='Продолжить текущую попытку'>
                      <span>
                        <Button
                          variant='outlined'
                          startIcon={<PlayCircle size={18} />}
                          onClick={() => handleContinue(tab.id)}
                          disabled={!canContinue}
                        >
                          Продолжить
                        </Button>
                      </span>
                    </Tooltip>

                    <Tooltip title='Сбросить попытку'>
                      <span>
                        <Button
                          variant='text'
                          startIcon={<RotateCcw size={18} />}
                          onClick={() => handleReset(tab.id)}
                          disabled={
                            tab.attempt.attemptsCount === 0 &&
                            !tab.attempt.started
                          }
                        >
                          Сбросить
                        </Button>
                      </span>
                    </Tooltip>
                  </ActionsRow>
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {filtered.length === 0 && (
        <Stack
          alignItems='center'
          justifyContent='center'
          style={{ padding: 48 }}
          spacing={1}
        >
          <Filter size={20} />
          <Typography>
            Ничего не найдено. Измените критерии поиска или фильтры.
          </Typography>
        </Stack>
      )}
    </PageRoot>
  );
};
