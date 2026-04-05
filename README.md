# mtpo-research

Прототип для НИР по оценке устойчивости DOM-парсеров к изменениям структуры веб-страниц с помощью мутационного тестирования.

Основной текст прикладной главы:
- [docs/chapter.md](/Users/alexander/Polytech/mtpo-research/docs/chapter.md)

Полезные документы:
- `docs/setup.md` — подготовка к эксперименту
- `docs/pilot.md` — описание пилотного эксперимента
- `docs/analysis.md` — анализ результатов и таблицы

## Команды

Загрузить HTML-датасет:

```bash
npm run dataset:fetch
```

Сгенерировать эталонные результаты:

```bash
npm run dataset:expected
```

Проверить парсеры на исходных страницах:

```bash
npm run parsers:check
```

Запустить мутационный эксперимент:

```bash
npm run mutations:run
```

Экспортировать результаты в CSV:

```bash
npm run results:export
```

## Структура

- `data/` — датасет, схема полей и эталоны
- `src/` — парсеры, мутации и раннеры
- `results/` — результаты baseline и мутационных прогонов
- `docs/` — текстовые материалы для НИР
