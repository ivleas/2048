# Архитектурные требования

## Структура проекта

Проект реализован как монорепозиторий (npm workspaces) и состоит из двух пакетов: основного приложения и библиотеки общих компонентов.

### 1. Основное приложение (`packages/app`)

**Назначение:** клиентское веб-приложение игры 2048 с сохранением прогресса, историей партий и переключаемыми темами.

**Структура папок:**
```text
packages/app/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   └── Layout.tsx              # Каркас с навигацией (Outlet)
│   ├── engine/
│   │   ├── types.ts                # Board, Direction, GameStatus, GameState, GameRecord
│   │   ├── GameEngine.ts           # Логика поля 4×4, сдвига и слияния плиток
│   │   ├── GameEngine.test.ts
│   │   ├── HistoryStack.ts         # Стек состояний для отмены хода
│   │   ├── HistoryStack.test.ts
│   │   ├── StorageService.ts       # Сохранение/загрузка в LocalStorage
│   │   ├── StorageService.test.ts
│   │   └── index.ts
│   ├── pages/
│   │   ├── theme/
│   │   │   ├── theme-context.ts    # Типы и контекст темы
│   │   │   ├── ThemeContext.tsx    # Провайдер темы с сохранением в LS
│   │   │   └── useTheme.ts         # Хук для доступа к теме
│   │   ├── Home.tsx                # Главная страница
│   │   ├── Home.test.tsx
│   │   ├── Game.tsx                # Игровое поле
│   │   ├── History.tsx             # История партий
│   │   ├── Settings.tsx            # Настройки и сброс данных
│   │   └── Profile.tsx             # Профиль и статистика
│   ├── styles/
│   │   ├── index.css               # Точка входа (импортирует всё)
│   │   ├── variables.css           # CSS-переменные тем (light/dark)
│   │   ├── base.css                # Reset, body, базовая типографика
│   │   ├── layout.css              # Навигация, контейнер, футер
│   │   ├── components.css          # Общие компоненты (кнопки, карточки)
│   │   ├── home.css                # Стили главной страницы
│   │   ├── game.css                # Игровое поле, плитки, оверлей
│   │   ├── history.css             # Список истории
│   │   ├── profile.css             # Профиль и статистика
│   │   └── settings.css            # Настройки и выбор темы
│   ├── App.tsx                     # Корневой компонент с ThemeProvider
│   ├── main.tsx                    # Точка входа приложения
│   ├── router.tsx                  # Конфигурация маршрутов
│   └── setupTests.ts
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── eslint.config.js
└── jest.config.js
```

**Архитектурные модули:**
- `GameEngine` — чистая логика поля 4×4. Любое направление сводится к сдвигу влево после поворота поля. Не зависит от React.
- `HistoryStack` — стек состояний для отмены хода (Undo). Хранит копии полей и счёта до каждого хода. Стек существует только в памяти страницы (не сохраняется в `localStorage`), ограничения размера нет.
- `StorageService` — сервис сохранения и загрузки в `localStorage`: состояние игры (`2048-game-state`), история (`2048-history`), рекорд (`2048-best-score`). Загруженные данные проверяются через type guards; ошибки доступа к хранилищу перехватываются через `try/catch`. `saveGameState` возвращает `boolean`, остальные функции записи и очистки не сообщают об ошибке.
- `theme/` — логика переключения тем: React-контекст, хук `useTheme`, сохранение выбора в `localStorage` под ключом `2048-theme` напрямую (минуя `StorageService`). Тема применяется к `document.documentElement` через атрибут `data-theme` и `colorScheme`.

**Роутинг:**
- `/` — главная страница (Home)
- `/game` — игровое поле (Game)
- `/history` — история игр (History)
- `/settings` — настройки (Settings)
- `/profile` — профиль игрока (Profile)

Все маршруты вложены в общий компонент `Layout` через `Outlet` из React Router.

### 2. Библиотека общих компонентов (`packages/ui-library`)

**Назначение:** UI-компоненты, используемые основным приложением.

**Структура папок:**
```text
packages/ui-library/
├── src/
│   ├── button/
│   │   ├── Button.tsx
│   │   └── Button.test.tsx
│   ├── fontSize.ts
│   ├── GameBoard.tsx
│   ├── GameBoard.test.tsx
│   ├── ScorePanel.tsx
│   ├── setupTests.ts
│   └── index.ts
├── package.json
├── tsconfig.json
├── jest.config.js
└── eslint.config.js
```

**Компоненты:**
- `Button` — кнопка с пропсами `label`, `onClick`, `disabled`, `variant` (primary/secondary), `size` (small/medium/large). Стили вариантов и размеров заданы inline-объектами внутри компонента.
- `GameBoard` — игровое поле 4×4. Принимает `grid: number[][]` и опциональный `mergedPositions?: Set<string>`. Рендерит плитки с классами `tile--{value}` (для `0` — `tile--empty`, для значений больше 2048 — `tile--big`), динамически подбирает размер шрифта в зависимости от количества цифр. Класс `tile--new` назначается всем ненулевым клеткам после изменения `grid`, класс `tile--merged` — позициям из `mergedPositions`.
- `ScorePanel` — панель счёта и рекорда с кнопками «Отменить ход» и «Новая игра». Принимает `score`, `highScore`, `onNewGame`, `onUndo`, `undoDisabled`.
- `fontSize` — чистая функция `getFontSize(value)`, возвращающая CSS-значение `clamp(...)` для размера шрифта плитки в зависимости от количества цифр в числе. Вынесена в отдельный модуль, чтобы не нарушать правило ESLint react-refresh/only-export-components, запрещающее экспорт не-компонентов из файлов с React-компонентами.


## Используемые библиотеки

| Библиотека | Версия | Назначение |
|------------|--------|------------|
| react | ^19.3.0 | UI-фреймворк |
| react-dom | ^19.3.0 | Рендеринг в DOM |
| react-router-dom | ^7.18.5 | Клиентский роутинг |
| @my-app/ui-library | * | Локальная библиотека компонентов |
| typescript | ~5.9.3 | Статическая типизация |
| vite | ^7.1.11 | Сборщик приложения |
| @vitejs/plugin-react | ^5.0.4 | React-плагин для Vite |
| jest | ^30.2.0 | Тестирование |
| jest-environment-jsdom | ^30.2.0 | Среда Jest для браузера |
| ts-jest | ^29.4.5 | Транспиляция TypeScript в Jest |
| identity-obj-proxy | ^3.0.0 | Мок CSS-импортов в Jest |
| @testing-library/react | ^16.3.0 | Тестирование React-компонентов |
| @testing-library/dom | ^10.0.0 | DOM-утилиты Testing Library |
| @testing-library/jest-dom | ~6.9.1 | Матчеры DOM |
| @testing-library/user-event | ^14.6.1 | Эмуляция пользовательских событий |
| eslint | ^9.36.0 | Линтинг кода |
| @eslint/js | ^9.36.0 | Базовые правила ESLint |
| typescript-eslint | ^8.45.0 | TypeScript-правила ESLint |
| eslint-plugin-react | ^7.37.5 | React-правила ESLint |
| eslint-plugin-react-hooks | ^7.1.1 | Правила хуков React |
| eslint-plugin-react-refresh | ^0.5.7 | Правила React Refresh |
| eslint-plugin-import | ^2.32.0 | Правила порядка импортов |
| globals | ^17.13.0 | Глобальные окружения ESLint |
| @types/jest | ^30.0.0 | Типы Jest |
| @types/node | ^26.6.4 | Типы Node.js |
| @types/react | ^19.3.0 | Типы React |
| @types/react-dom | ^19.3.0 | Типы ReactDOM |

Версии приведены по `packages/app/package.json`; общие devDependencies продублированы в `packages/ui-library/package.json`.


## Использование библиотеки компонентов

Основное приложение подключает библиотеку как локальную зависимость через npm workspaces (`"@my-app/ui-library": "*"`). Компоненты импортируются стандартным образом:

```tsx
import { Button, GameBoard, ScorePanel } from '@my-app/ui-library'
```

Библиотека собирается в формат ES-модулей (папка `dist/`) и автоматически пересобирается при установке зависимостей через скрипт `prepare` в корневом `package.json`. В тестах приложения импорт `@my-app/ui-library` перенаправляется через `moduleNameMapper` (`packages/app/jest.config.js`) на исходники `packages/ui-library/src/index.ts`.

## Направление зависимостей

```
┌─────────────────────────────────────┐
│            app (игра)               │
│                                     │
│   import { Button, GameBoard,       │
│     ScorePanel } from               │
│       '@my-app/ui-library'  ────────┼──┐
│                                     │  │
└─────────────────────────────────────┘  │
                                         ▼
                              ┌──────────────────────┐
                              │  ui-library          │
                              │  (общие компоненты)  │
                              └──────────────────────┘
```

Зависимости направлены **строго в одну сторону**: приложение знает о библиотеке, но библиотека ничего не знает о приложении.

## Разделение ответственности

- **`engine/`** — чистая логика игры, без зависимостей от React. Легко тестируется.
- **`pages/`** — страницы приложения, связывают движок с UI. `Game.tsx` оркестрирует состояние партии (поле, счёт, рекорд, экраны победы/поражения, обработку стрелок, запись в историю) и локально дублирует `WINNING_TILE` и `hasWinningTile`, так как они не реэкспортированы из `engine/index.ts`.
- **`pages/theme/`** — логика переключения тем (React-контекст, хук).
- **`components/`** — каркасные компоненты (Layout).
- **`ui-library`** — UI-компоненты: Button, GameBoard, ScorePanel. Компоненты используют общие CSS-переменные темы, а стили поля и панели счёта подключаются приложением.
- **`styles/`** — стили, разделённые по функциональности: переменные тем, база, лейаут, компоненты, страницы.

## Тестирование

В `app` расположены тесты игровой логики (`GameEngine.test.ts`), стека отмены ходов (`HistoryStack.test.ts`), сервиса хранения (`StorageService.test.ts`) и главной страницы (`Home.test.tsx`).

В `ui-library` находятся юнит-тесты компонентов `Button` и `GameBoard`; `ScorePanel` тестами не покрыт.

Страницы `Game.tsx`, `History.tsx`, `Profile.tsx`, `Settings.tsx`, компоненты `Layout.tsx`, `ScorePanel.tsx` и `ThemeContext.tsx` тестами не покрыты. CI-конфигурация в репозитории отсутствует.

Для запуска используется Jest. Покрытие кода проверяется командами `npm run test:coverage --workspace=packages/app` и `npm run test:coverage --workspace=packages/ui-library`.

В конфигурации Jest не заданы `collectCoverageFrom` и `coverageThreshold`, поэтому в отчёт попадают только модули, импортируемые тестами, и пороги покрытия не проверяются.

### Покрытие протестированных модулей

| Модуль | Stmts | Branch | Funcs | Lines |
|---|---|---|---|---|
| `GameEngine.ts` | 100% | 100% | 100% | 100% |
| `HistoryStack.ts` | 100% | 100% | 100% | 100% |
| `StorageService.ts` | 100% | 100% | 100% | 100% |
| `Home.tsx` | 83.33% | 100% | 33.33% | 81.81% |
| `GameBoard.tsx` | 92.3% | 86.66% | 77.77% | 92% |
| `fontSize.ts` | 100% | 100% | 100% | 100% |
| `Button.tsx` | 100% | 100% | 100% | 100% |

Текущее состояние: 65 тестов в `packages/app` (4 набора) и 8 тестов в `packages/ui-library` (2 набора).
