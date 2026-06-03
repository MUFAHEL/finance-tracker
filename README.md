# ФинТрекер — PWA для предпринимателей

Мобильный трекер доходов и расходов на React + TypeScript + Tailwind + Supabase.

## Стек

- Vite, React 19, TypeScript
- Tailwind CSS
- Supabase (Auth + PostgreSQL + RLS)
- Chart.js / react-chartjs-2
- vite-plugin-pwa

## Быстрый старт

1. Скопируйте `.env.example` в `.env` и укажите ключи Supabase:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

2. В [Supabase SQL Editor](https://supabase.com/dashboard) выполните `supabase/schema.sql`.

3. Включите Email auth в Authentication → Providers.

4. Установите зависимости и запустите:

```bash
npm install
npm run dev
```

5. (Опционально) Сгенерируйте PNG-иконки для PWA:

```bash
npm i -D sharp
node scripts/generate-icons.mjs
```

## Сборка и PWA

```bash
npm run build
npm run preview
```

На телефоне откройте сайт в Chrome/Safari → «Добавить на главный экран».

## Экраны

| Вкладка    | Функции                                      |
|-----------|-----------------------------------------------|
| Обзор     | Метрики месяца, график за 6 месяцев          |
| Операции  | Список, фильтры, добавление дохода/расхода    |
| Цели      | Долг и накопления с прогресс-барами          |
| Бюджет    | Лимиты по категориям расходов                |

## Структура

```
src/
  components/   UI-компоненты
  hooks/        useAuth, useData
  lib/          supabase, utils
  pages/        экраны
  types/        категории и типы
supabase/
  schema.sql    таблицы и RLS
```
