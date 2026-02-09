import { z } from 'zod';

// Схема для блока кода
export const CodeBlockSchema = z.object({
  language: z.string().default('text'),
  code: z.string(),
  filename: z.string().optional(),
  lineNumbers: z.boolean().default(false),
  highlightedLines: z.array(z.number()).default([]),
  collapsible: z.boolean().default(false),
  collapsedByDefault: z.boolean().default(false),
});

export type CodeBlock = z.infer<typeof CodeBlockSchema>;

// Базовая схема вопроса с поддержкой кода
const QuestionBase = z.object({
  id: z.string(),
  text: z.string(),
  type: z.enum(['single', 'multi']),
  options: z.array(
    z.object({
      id: z.union([z.string(), z.number()]),
      text: z.string(),
      correct: z.boolean(),
    })
  ),
  explanation: z.string().optional(),
  // Поля для кода (необязательные) - поддерживаем как строку, объект или null
  code: z.union([z.string(), CodeBlockSchema, z.null()]).optional(),
  codeBlocks: z.array(CodeBlockSchema).optional(),
});

// Функция для нормализации языка
function normalizeLanguage(lang: string): string {
  const languageMap: Record<string, string> = {
    js: 'javascript',
    ts: 'typescript',
    py: 'python',
    rb: 'ruby',
    php: 'php',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    cs: 'csharp',
    go: 'go',
    rs: 'rust',
    swift: 'swift',
    kt: 'kotlin',
    scala: 'scala',
    html: 'html',
    css: 'css',
    scss: 'scss',
    sass: 'sass',
    less: 'less',
    json: 'json',
    xml: 'xml',
    yaml: 'yaml',
    yml: 'yaml',
    toml: 'toml',
    ini: 'ini',
    sh: 'bash',
    bash: 'bash',
    zsh: 'bash',
    fish: 'bash',
    ps1: 'powershell',
    sql: 'sql',
    r: 'r',
    matlab: 'matlab',
    julia: 'julia',
    dart: 'dart',
    elm: 'elm',
    clojure: 'clojure',
    haskell: 'haskell',
    fsharp: 'fsharp',
    ocaml: 'ocaml',
    reason: 'reason',
    nim: 'nim',
    zig: 'zig',
    v: 'v',
    crystal: 'crystal',
    groovy: 'groovy',
    perl: 'perl',
    lua: 'lua',
    erlang: 'erlang',
    elixir: 'elixir',
    clojurescript: 'clojurescript',
    coffeescript: 'coffeescript',
    livescript: 'livescript',
    typescript: 'typescript',
    javascript: 'javascript',
    text: 'text',
    plain: 'text',
    plaintext: 'text',
  };

  const normalized = languageMap[lang.toLowerCase()];
  return normalized || 'text';
}

// Схема для валидации и нормализации набора данных
const DatasetSchemaRaw = z.object({
  id: z.string(),
  version: z.union([z.string(), z.number()]),
  title: z.string().optional(),
  name: z.string().optional(),
  description: z.string().optional(),
  questions: z.array(QuestionBase),
  hash: z.string().optional(), // Добавляем для обратной совместимости
});

// Функция для валидации и нормализации набора данных
export function validateAndNormalizeDataset(data: unknown) {
  const parsed = DatasetSchemaRaw.parse(data);

  // Нормализация полей набора данных
  const normalizedDataset = {
    ...parsed,
    // Нормализуем version в строку
    version: String(parsed.version),
    // Используем name как title, если title отсутствует
    title: parsed.title || parsed.name || parsed.id,
    // Не удаляем поле name, чтобы сохранить совместимость
  };

  // Нормализация вопросов
  const normalizedQuestions = normalizedDataset.questions.map(q => {
    const normalized = { ...q };

    // Если есть только code, преобразуем в codeBlocks
    if (q.code && !q.codeBlocks) {
      if (typeof q.code === 'string') {
        // Если code - строка, создаем простой блок кода
        normalized.codeBlocks = [
          {
            language: 'text',
            code: q.code,
            filename: undefined,
            lineNumbers: false,
            highlightedLines: [],
            collapsible: false,
            collapsedByDefault: false,
          },
        ];
      } else if (q.code !== null) {
        // Если code - объект (не null), используем его как есть
        normalized.codeBlocks = [q.code];
      }
      // Если code === null, ничего не делаем
      delete normalized.code;
    }

    // Нормализация языков в codeBlocks
    if (normalized.codeBlocks) {
      normalized.codeBlocks = normalized.codeBlocks.map(block => ({
        ...block,
        language: normalizeLanguage(block.language),
      }));
    }

    return normalized;
  });

  // Проверка корректности количества правильных ответов
  const validatedQuestions = normalizedQuestions.map(q => {
    const correctCount = q.options.filter(opt => opt.correct).length;

    if (q.type === 'single' && correctCount !== 1) {
      throw new Error(
        `Вопрос ${q.id}: для типа 'single' должно быть ровно 1 правильный ответ, найдено ${correctCount}`
      );
    }

    if (q.type === 'multi' && correctCount < 1) {
      throw new Error(
        `Вопрос ${q.id}: для типа 'multi' должно быть минимум 1 правильный ответ, найдено ${correctCount}`
      );
    }

    return q;
  });

  return {
    ...normalizedDataset,
    questions: validatedQuestions,
  };
}

export type Question = z.infer<typeof QuestionBase>;
export type Dataset = z.infer<typeof DatasetSchemaRaw>;
export type AnswersMap = Record<string, string[]>;
