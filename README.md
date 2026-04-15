# mtpo-research

Прототип НИР по оценке устойчивости DOM-парсеров к структурным изменениям веб-страниц с помощью мутационного тестирования.

Текущая конфигурация проекта:

1. корпус включает 20 локально сохраненных страниц;
2. покрыты 5 платформ: `Wikipedia`, `GitHub`, `Habr`, `PyPI`, `MDN`;
3. реализованы 4 стратегии парсинга: `fragile`, `intermediate`, `textAnchor`, `resilient`;
4. поддерживаются одиночные и двойные DOM-мутации;
5. в результаты добавлены метрики частичной деградации по обязательным полям.

Основные документы:

- [docs/chapter.md](/Users/alexander/Polytech/mtpo-research/docs/chapter.md) — прикладная глава
- [docs/analysis.md](/Users/alexander/Polytech/mtpo-research/docs/analysis.md) — сводный анализ результатов
- [docs/setup.md](/Users/alexander/Polytech/mtpo-research/docs/setup.md) — подготовка и воспроизведение эксперимента
- [docs/pilot.md](/Users/alexander/Polytech/mtpo-research/docs/pilot.md) — краткая сводка эксперимента
- [docs/theses.md](/Users/alexander/Polytech/mtpo-research/docs/theses.md) — текст тезисов

## Команды

```bash
npm run dataset:fetch
npm run dataset:expected
npm run parsers:check
npm run mutations:run
npm run benchmark:run
npm run results:export
```

## Структура

- `data/` — источники, локальные HTML, схема полей и expected
- `src/parsers/` — реализации `fragile`, `intermediate`, `textAnchor`, `resilient`
- `src/mutations/` — набор DOM-мутаций по платформам
- `src/runner/` — baseline и мутационный раннер
- `results/` — JSON/CSV со сводками и детальными прогонами
- `docs/` — материалы для пояснительной записки и тезисов
