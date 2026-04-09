# Краткая сводка эксперимента

Текущая конфигурация стенда:

1. 20 страниц;
2. 5 платформ: `Wikipedia`, `GitHub`, `Habr`, `PyPI`, `MDN`;
3. 4 стратегии парсинга: `fragile`, `intermediate`, `textAnchor`, `resilient`;
4. baseline-проверка и основной мутационный прогон;
5. метрики полной и частичной деградации.

Ключевые свойства текущего эксперимента:

1. все baseline-прогоны проходят успешно;
2. результаты сохраняются в `JSON` и `CSV`;
3. по нескольким платформам наблюдается устойчивое различие между `fragile`, `intermediate`, `textAnchor` и `resilient`;
4. в сводке доступны как бинарные исходы, так и `fieldCoverage`, `missingFieldCount`, `degradationLevel`.

Подробная актуальная интерпретация теперь приведена в [docs/analysis.md](/Users/alexander/Polytech/mtpo-research/docs/analysis.md) и [docs/chapter.md](/Users/alexander/Polytech/mtpo-research/docs/chapter.md).
