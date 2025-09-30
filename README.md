
# PM App — Frontend-only (Vite + React)

**Без бэкенда.** Все данные — в IndexedDB через `localforage`. Готово для Vercel.

## Возможности
- Проекты: GitHub repo link сохранение и быстрый переход
- Команда: добавление участников (имя/фамилия, должность, area, фото)
- Задачи: создание, карточки, **Drag&Drop** (Todo/In Progress/Review/Done), назначение, **Mark Done**, **Delete**
- Комментарии, вложения (храним в IndexedDB как DataURL)
- Уведомления (in‑app bell)
- Встречи: Join‑link + **скачивание .ics**
- **ICS** проекта (дедлайны задач одним файлом)
- Whiteboard (рисовать, undo, clear, автосейв)
- Поиск/фильтр по задачам
- Светлая/тёмная тема

## Запуск
```bash
npm i
npm run dev
# http://localhost:5173
```

## Сборка и деплой на Vercel
- Framework Preset: **Vite**
- Install Command: **npm i**
- Build Command: **npm run build**
- Output Directory: **dist**
