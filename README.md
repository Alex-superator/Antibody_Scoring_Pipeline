---
title: Antibody Scoring Pipeline
emoji: 🧬
colorFrom: blue
colorTo: green
sdk: docker
pinned: false
app_port: 7860
---

# Antibody Scoring Pipeline (SOTA)

🧬 **Antibody Scoring Pipeline** — это современная биоинформатическая платформа для высокоточного скоринга антител. Приложение сочетает в себе быстрые статистические методы и глубокое обучение для оценки ключевых терапевтических характеристик.

## ✨ Ключевые возможности

*   **Toxicity Scoring:** Прогнозирование цитотоксических рисков.
*   **Allergenicity:** Оценка потенциальной аллергенности последовательности.
*   **Immunogenicity:** Поиск B-клеточных и T-клеточных эпитопов.
*   **Biophysical Stability:** Расчет индекса нестабильности и pI.
*   **SOTA Mode:** Использование Protein Transformers (Gemini) для интеллектуального анализа.

## 🎨 Дизайн и UI

Проект выполнен в стиле **Sophisticated Dark** — профессиональный темный интерфейс с акцентом на читаемость данных и аналитическую точность. Включает в себя:
*   Интерактивные дашборды для визуализации скоринга.
*   MLFlow Terminal для отслеживания сессий анализа.
*   Профессиональную типографику (Inter + JetBrains Mono).

## 🛠 Технологический стек

*   **Frontend:** React 19 + Vite + Tailwind CSS + Framer Motion.
*   **Backend:** Node.js + Express (API для физико-химических расчетов).
*   **AI Engine:** Gemini 3-Flash (SOTA LLM для биоинформатики).
*   **Analytics:** Biopython (в Python-модулях) и кастомные JS-дескрипторы.

## 🚀 Деплой и запуск

### Локально:
```bash
npm install
npm run dev
```

### На Hugging Face Spaces:
1. Создайте Space с **Docker SDK**.
2. В настройках добавьте `GEMINI_API_KEY`.
3. Приложение автоматически развернется на порту 3000 (проксируется на 7860 в HF).

## 📁 Структура проекта

*   `/src`: Исходный код фронтенда (React).
*   `/server.ts`: API-сервер для расчетов и обслуживания приложения.
*   `/app`: (Дополнительно) Python-реализация пайплайна на FastAPI.
*   `metadata.json`: Метаданные приложения.

---
*Developed for Alexandria Antibody Discovery. Optimized for SOTA performance.*

---
*Created with ❤️ for Alexandria Antibody Discovery.*
