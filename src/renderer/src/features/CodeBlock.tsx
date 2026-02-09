import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Box,
  IconButton,
  Tooltip,
  Collapse,
  Typography,
  useTheme as useMuiTheme,
} from '@mui/material';
import { Highlight, themes } from 'prism-react-renderer';
import React, { useState, useMemo, useCallback } from 'react';
import { CodeBlock as CodeBlockType } from './UploadFiles/models/schema';
// import type { CodeBlock as CodeBlockType } from '@/models/schema'

interface CodeBlockProps {
  codeBlock: CodeBlockType;
  index: number;
}

export function CodeBlock({ codeBlock, index }: CodeBlockProps) {
  const muiTheme = useMuiTheme();
  const [collapsed, setCollapsed] = useState(codeBlock.collapsedByDefault);
  const [copySuccess, setCopySuccess] = useState(false);

  // Выбор темы Prism в зависимости от MUI темы
  const prismTheme = useMemo(() => {
    return muiTheme.palette.mode === 'dark'
      ? themes.dracula
      : themes.duotoneLight;
  }, [muiTheme.palette.mode]);

  // Мемоизация токенов для производительности
  const tokens = useMemo(() => {
    return codeBlock.code;
  }, [codeBlock.code, codeBlock.language]);

  // Обработчик копирования кода
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(codeBlock.code);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      // Fallback для старых браузеров
      const textArea = document.createElement('textarea');
      textArea.value = codeBlock.code;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  }, [codeBlock.code]);

  // Переключение сворачивания
  const toggleCollapse = useCallback(() => {
    setCollapsed(prev => !prev);
  }, []);

  // Определение высоты строки для подсветки
  const lineHeight = 1.5;
  const fontSize = 14;

  return (
    <Box
      role='region'
      aria-label={`Блок кода ${codeBlock.filename ? `файла ${codeBlock.filename}` : `#${index + 1}`}`}
      sx={{
        mb: 2,
        border: `1px solid ${muiTheme.palette.divider}`,
        borderRadius: 1,
        overflow: 'hidden',
        backgroundColor: muiTheme.palette.background.paper,
        transition: 'all 0.2s ease-in-out',
      }}
    >
      {/* Заголовок блока кода */}
      {(codeBlock.filename || codeBlock.collapsible) && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2,
            py: 1,
            backgroundColor: muiTheme.palette.action.hover,
            borderBottom: `1px solid ${muiTheme.palette.divider}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {codeBlock.filename && (
              <Typography
                variant='caption'
                sx={{
                  fontFamily: 'monospace',
                  fontWeight: 500,
                  color: muiTheme.palette.text.secondary,
                }}
              >
                {codeBlock.filename}
              </Typography>
            )}
            <Typography
              variant='caption'
              sx={{
                px: 1,
                py: 0.5,
                backgroundColor: muiTheme.palette.background.paper,
                borderRadius: 0.5,
                fontFamily: 'monospace',
                fontSize: '0.75rem',
                color: muiTheme.palette.text.secondary,
                border: `1px solid ${muiTheme.palette.divider}`,
              }}
            >
              {codeBlock.language}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {codeBlock.collapsible && (
              <Tooltip title={collapsed ? 'Развернуть код' : 'Свернуть код'}>
                <IconButton
                  size='small'
                  onClick={toggleCollapse}
                  aria-label={collapsed ? 'Развернуть код' : 'Свернуть код'}
                  sx={{ p: 0.5 }}
                >
                  {collapsed ? (
                    <ExpandMoreIcon fontSize='small' />
                  ) : (
                    <ExpandLessIcon fontSize='small' />
                  )}
                </IconButton>
              </Tooltip>
            )}

            <Tooltip title={copySuccess ? 'Скопировано!' : 'Копировать код'}>
              <IconButton
                size='small'
                onClick={handleCopy}
                aria-label='Копировать код в буфер обмена'
                sx={{
                  p: 0.5,
                  color: copySuccess
                    ? muiTheme.palette.success.main
                    : muiTheme.palette.action.active,
                }}
              >
                <ContentCopyIcon fontSize='small' />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      )}

      {/* Блок кода */}
      <Collapse in={!collapsed} timeout={200}>
        <Box
          sx={{
            position: 'relative',
            overflow: 'auto',
            maxHeight: '400px',
            '&::-webkit-scrollbar': {
              width: 8,
              height: 8,
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: muiTheme.palette.action.hover,
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: muiTheme.palette.action.disabled,
              borderRadius: 4,
              '&:hover': {
                backgroundColor: muiTheme.palette.action.active,
              },
            },
          }}
        >
          <Highlight
            theme={prismTheme}
            code={tokens}
            language={codeBlock.language}
          >
            {({ className, style, tokens, getLineProps, getTokenProps }) => (
              <pre
                className={className}
                style={{
                  ...style,
                  margin: 0,
                  padding: codeBlock.lineNumbers ? '16px 16px 16px 0' : '16px',
                  fontSize: `${fontSize}px`,
                  lineHeight,
                  fontFamily:
                    'Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace',
                  backgroundColor: 'transparent',
                }}
              >
                {tokens.map((line: any, i: number) => {
                  const lineNumber = i + 1;
                  const isHighlighted =
                    codeBlock.highlightedLines.includes(lineNumber);
                  const lineProps = getLineProps({ line, key: i });
                  const { key, ...linePropsWithoutKey } = lineProps;

                  return (
                    <div
                      key={key}
                      {...linePropsWithoutKey}
                      style={{
                        display: 'flex',
                        backgroundColor: isHighlighted
                          ? muiTheme.palette.mode === 'dark'
                            ? 'rgba(255, 255, 0, 0.1)'
                            : 'rgba(255, 255, 0, 0.2)'
                          : 'transparent',
                        borderLeft: isHighlighted
                          ? `3px solid ${muiTheme.palette.warning.main}`
                          : '3px solid transparent',
                        paddingLeft: codeBlock.lineNumbers ? '16px' : '0',
                      }}
                    >
                      {codeBlock.lineNumbers && (
                        <Box
                          component='span'
                          sx={{
                            display: 'inline-block',
                            width: '3em',
                            textAlign: 'right',
                            marginRight: '1em',
                            userSelect: 'none',
                            color: muiTheme.palette.text.disabled,
                            fontSize: '0.9em',
                            fontFamily: 'monospace',
                            borderRight: `1px solid ${muiTheme.palette.divider}`,
                            paddingRight: '1em',
                          }}
                        >
                          {lineNumber}
                        </Box>
                      )}

                      <Box component='span' sx={{ flex: 1 }}>
                        {line.map((token: any, key: number) => {
                          const tokenProps = getTokenProps({ token, key });
                          const { key: tokenKey, ...tokenPropsWithoutKey } =
                            tokenProps;
                          return (
                            <span key={tokenKey} {...tokenPropsWithoutKey} />
                          );
                        })}
                      </Box>
                    </div>
                  );
                })}
              </pre>
            )}
          </Highlight>
        </Box>
      </Collapse>
    </Box>
  );
}
