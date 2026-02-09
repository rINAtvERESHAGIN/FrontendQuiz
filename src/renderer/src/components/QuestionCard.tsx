import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import {
  Card,
  CardHeader,
  CardContent,
  Box,
  Button,
  Typography,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Collapse,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import React from 'react';

import { CodeBlock } from '../features/CodeBlock';

import { ru as strings } from '../shared/i18n/strings';
import { Question } from '@renderer/features/UploadFiles/models/schema';

type CardStatus = 'neutral' | 'draft' | 'unanswered' | 'correct' | 'wrong';

export type QuestionCardProps = {
  question: Question;
  index: number;
  selected?: string[];
  locked: boolean;
  finished: boolean;
  showExplanationByDefault: boolean;
  isWrong: boolean;
  isUnanswered: boolean;
  flashKey?: number; // меняется при клике по чипу
  onChange: (selected: string[]) => void;
  onClear: () => void;
};

export function QuestionCard({
  question,
  index,
  selected = [],
  locked,
  finished,
  showExplanationByDefault,
  isWrong,
  isUnanswered,
  flashKey = 0,
  onChange,
  onClear,
}: QuestionCardProps) {
  const hasAnswer = selected.length > 0;
  const status: CardStatus = finished
    ? isUnanswered
      ? 'unanswered'
      : isWrong
        ? 'wrong'
        : 'correct'
    : hasAnswer
      ? 'draft'
      : 'neutral';

  // локальный флаг для «мигания» без keyframes
  const [flash, setFlash] = React.useState(false);
  React.useEffect(() => {
    if (flashKey === 0) return;
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 180);
    return () => clearTimeout(t);
  }, [flashKey]);

  const bgTone = (theme: any, color: any) =>
    theme.palette.mode === 'light'
      ? alpha(color.main, 0.08)
      : alpha(color.main, 0.14);

  const getColors = (theme: any) => {
    switch (status) {
      case 'draft':
        return {
          border:
            theme.palette.mode === 'light'
              ? theme.palette.primary[200]
              : theme.palette.primary[700],
          leftBar: theme.palette.primary.main,
          bg: theme.palette.background.paper,
        };
      case 'unanswered':
        return {
          border: theme.palette.warning.main,
          leftBar: theme.palette.warning.main,
          bg: bgTone(theme, theme.palette.warning),
        };
      case 'correct':
        return {
          border: theme.palette.success.main,
          leftBar: theme.palette.success.main,
          bg: bgTone(theme, theme.palette.success),
        };
      case 'wrong':
        return {
          border: theme.palette.error.main,
          leftBar: theme.palette.error.main,
          bg: bgTone(theme, theme.palette.error),
        };
      default:
        return {
          border: 'divider',
          leftBar: 'divider',
          bg: 'background.paper',
        };
    }
  };

  const handleSingle = (value: string) => {
    if (!locked) onChange([value]);
  };
  const handleMultiToggle = (value: string, checked: boolean) => {
    if (locked) return;
    const curr = new Set(selected ?? []);
    checked ? curr.add(value) : curr.delete(value);
    onChange(Array.from(curr));
  };

  const StatusChip = () => {
    switch (status) {
      case 'correct':
        return (
          <Chip
            size='small'
            color='success'
            variant='outlined'
            icon={<CheckCircleIcon fontSize='small' aria-hidden />}
            label='Верно'
            aria-label='Ответ верный'
          />
        );
      case 'wrong':
        return (
          <Chip
            size='small'
            color='error'
            variant='outlined'
            icon={<ErrorOutlineIcon fontSize='small' aria-hidden />}
            label='Неверно'
            aria-label='Ответ неверный'
          />
        );
      case 'unanswered':
        return (
          <Chip
            size='small'
            color='warning'
            variant='outlined'
            icon={<PriorityHighIcon fontSize='small' aria-hidden />}
            label='Неотвечено'
            aria-label='Ответ отсутствует'
          />
        );
      case 'draft':
        return (
          <Chip
            size='small'
            variant='outlined'
            icon={<EditNoteIcon fontSize='small' aria-hidden />}
            label='Черновик'
            aria-label='Черновик ответа'
          />
        );
      default:
        return null;
    }
  };

  // показываем объяснение всегда после сдачи (если есть)
  const [openExp, setOpenExp] = React.useState(showExplanationByDefault);
  React.useEffect(() => {
    setOpenExp(showExplanationByDefault);
  }, [showExplanationByDefault]);

  const expId = `exp-${question.id}`;
  const ariaInvalid = status === 'wrong' ? true : undefined;
  const ariaDescribedBy =
    status === 'wrong' && question.explanation ? expId : undefined;
  const lockTooltip = locked
    ? 'Завершённая попытка — ответы заблокированы'
    : '';

  return (
    <Card
      variant='outlined'
      role='group'
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      sx={theme => {
        const c = getColors(theme);
        return {
          mb: 2,
          position: 'relative',
          borderColor: c.border,
          bgcolor: c.bg,
          transition:
            'border-color 180ms ease, background-color 180ms ease, box-shadow 180ms ease',
          boxShadow: flash ? `0 0 0 3px ${theme.palette.warning.main}` : 'none',
          '&::before': {
            content: '""',
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 4,
            bgcolor: c.leftBar,
          },
        };
      }}
    >
      <CardHeader
        titleTypographyProps={{ variant: 'subtitle1' }}
        title={`${index + 1}. ${question.text}`}
        action={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {question.explanation && (
              <Tooltip
                title={openExp ? 'Скрыть объяснение' : 'Показать объяснение'}
              >
                <span>
                  <IconButton
                    size='small'
                    onClick={() => setOpenExp(v => !v)}
                    aria-label={
                      openExp ? 'Скрыть объяснение' : 'Показать объяснение'
                    }
                    disabled={!question.explanation}
                  >
                    <InfoOutlinedIcon fontSize='small' />
                  </IconButton>
                </span>
              </Tooltip>
            )}
            <StatusChip />
          </Box>
        }
      />

      <CardContent sx={{ pt: 0 }}>
        {/* Блоки кода */}
        {question.codeBlocks && question.codeBlocks.length > 0 && (
          <Box sx={{ mb: 2 }}>
            {question.codeBlocks.map((codeBlock, codeIndex) => (
              <CodeBlock
                key={codeIndex}
                codeBlock={codeBlock}
                index={codeIndex}
              />
            ))}
          </Box>
        )}

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 2,
          }}
        >
          <FormControl
            component='fieldset'
            disabled={locked}
            aria-label={question.text}
          >
            {question.type === 'single' ? (
              <RadioGroup
                value={selected[0] ?? ''}
                onChange={e => handleSingle(e.target.value)}
              >
                {question.options.map(opt => (
                  <Tooltip
                    key={String(opt.id)}
                    title={lockTooltip}
                    disableHoverListener={!locked}
                  >
                    <Box>
                      <FormControlLabel
                        value={String(opt.id)}
                        control={<Radio />}
                        label={opt.text}
                        sx={theme => ({
                          ...(finished &&
                            status === 'wrong' &&
                            selected.includes(String(opt.id)) &&
                            !opt.correct && {
                              border: `1px dashed ${theme.palette.error.main}`,
                              borderRadius: 1,
                              pl: 1,
                              pr: 1,
                            }),
                          transition:
                            'background-color 180ms ease, border-color 180ms ease',
                        })}
                      />
                      {finished && opt.correct && (
                        <Typography
                          component='span'
                          variant='caption'
                          sx={{
                            ml: 1,
                            verticalAlign: 'middle',
                            color: 'success.main',
                          }}
                          aria-hidden
                        >
                          <CheckCircleIcon
                            sx={{
                              fontSize: 18,
                              mr: 0.5,
                              verticalAlign: 'text-bottom',
                            }}
                          />
                          правильный вариант
                        </Typography>
                      )}
                    </Box>
                  </Tooltip>
                ))}
              </RadioGroup>
            ) : (
              <Box>
                {question.options.map(opt => {
                  const value = String(opt.id);
                  const checked = (selected ?? []).includes(value);
                  return (
                    <Tooltip
                      key={value}
                      title={lockTooltip}
                      disableHoverListener={!locked}
                    >
                      <Box>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={checked}
                              onChange={e =>
                                handleMultiToggle(value, e.target.checked)
                              }
                            />
                          }
                          label={opt.text}
                          sx={theme => ({
                            ...(finished &&
                              status === 'wrong' &&
                              checked &&
                              !opt.correct && {
                                border: `1px dashed ${theme.palette.error.main}`,
                                borderRadius: 1,
                                pl: 1,
                                pr: 1,
                              }),
                            transition:
                              'background-color 180ms ease, border-color 180ms ease',
                          })}
                        />
                        {finished && opt.correct && (
                          <Typography
                            component='span'
                            variant='caption'
                            sx={{
                              ml: 1,
                              verticalAlign: 'middle',
                              color: 'success.main',
                            }}
                            aria-hidden
                          >
                            <CheckCircleIcon
                              sx={{
                                fontSize: 18,
                                mr: 0.5,
                                verticalAlign: 'text-bottom',
                              }}
                            />
                            правильный вариант
                          </Typography>
                        )}
                      </Box>
                    </Tooltip>
                  );
                })}
              </Box>
            )}
          </FormControl>

          <Box
            sx={{ minWidth: 160, display: 'flex', justifyContent: 'flex-end' }}
          >
            <Button
              size='small'
              variant='outlined'
              onClick={onClear}
              disabled={locked || (selected?.length ?? 0) === 0}
            >
              {strings.clearAnswer}
            </Button>
          </Box>
        </Box>

        {question.explanation && (
          <Collapse in={finished && openExp} timeout={220} unmountOnExit>
            <Alert
              id={`exp-${question.id}`}
              severity={status === 'wrong' ? 'error' : 'info'}
              sx={{ mt: 2 }}
            >
              <Typography variant='subtitle2' gutterBottom>
                {strings.explanation}
              </Typography>
              <Typography variant='body2'>{question.explanation}</Typography>
            </Alert>
          </Collapse>
        )}
      </CardContent>
    </Card>
  );
}
