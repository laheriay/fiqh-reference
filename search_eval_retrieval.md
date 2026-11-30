# Search retrieval evaluation (real encyclopaedia indexes)

Generated 2026-11-30T11:11Z by scripts/eval_retrieval.mjs. Default search = first 4 index sections of each of the four madhhabs (as the website does).

Relevant = one of the top 3 labels contains every expected Arabic concept (automatic check; a strict proxy).

## english (275 queries)

| Measure | new | old |
|---|---|---|
| No results in any madhhab | 0.4% | 16.4% |
| Relevant top-3 in at least one madhhab | 98.2% | 46.2% |
| Madhhabs with relevant top-3 (avg of 4) | 3.68 | 1.49 |
| Median local time per query (ms) | 2307 | 2318 |

| style | n | new relevant | old relevant |
|---|---|---|---|
| keywords | 20 | 100.0% | 60.0% |
| in_islam | 31 | 100.0% | 54.8% |
| school_question | 28 | 100.0% | 57.1% |
| question_lowercase | 12 | 100.0% | 25.0% |
| spelling_variant | 20 | 100.0% | 40.0% |
| four_madhhabs | 45 | 100.0% | 57.8% |
| question | 35 | 97.1% | 40.0% |
| school | 17 | 100.0% | 35.3% |
| misspelling | 21 | 95.2% | 42.9% |
| compare | 20 | 100.0% | 35.0% |
| permissible | 4 | 75.0% | 25.0% |
| ruling | 13 | 100.0% | 53.8% |
| halal | 9 | 77.8% | 11.1% |

| topic | n | new relevant | old relevant |
|---|---|---|---|
| taharah | 45 | 97.8% | 57.8% |
| salah | 39 | 97.4% | 35.9% |
| janazah | 8 | 100.0% | 12.5% |
| sawm | 22 | 100.0% | 50.0% |
| zakat | 16 | 100.0% | 50.0% |
| hajj | 13 | 100.0% | 53.8% |
| nikah | 16 | 93.8% | 43.8% |
| talaq | 12 | 100.0% | 50.0% |
| inheritance | 7 | 100.0% | 14.3% |
| business | 22 | 95.5% | 40.9% |
| food | 16 | 93.8% | 25.0% |
| oaths | 4 | 100.0% | 50.0% |
| dress | 14 | 100.0% | 71.4% |
| recreation | 13 | 100.0% | 38.5% |
| crimes | 9 | 100.0% | 66.7% |
| judiciary | 3 | 100.0% | 66.7% |
| jihad | 4 | 100.0% | 75.0% |
| conduct | 12 | 100.0% | 41.7% |

Worst failures (new, no relevant result):

| query | madhhabs with any result | top label (first school with results) |
|---|---|---|
| Is it permissible to recite Quran in a state of janabah? | 0 |  |
| takig back a gift | 4 | ما باب الهبة؟ |

## urdu (34 queries)

| Measure | new | old |
|---|---|---|
| No results in any madhhab | 2.9% | 8.8% |
| Relevant top-3 in at least one madhhab | 97.1% | 61.8% |
| Madhhabs with relevant top-3 (avg of 4) | 3.71 | 1.91 |
| Median local time per query (ms) | 2013 | 2459 |

| style | n | new relevant | old relevant |
|---|---|---|---|
| X | 17 | 100.0% | 76.5% |
| کیا X جائز ہے | 17 | 94.1% | 47.1% |

| topic | n | new relevant | old relevant |
|---|---|---|---|
| taharah | 5 | 100.0% | 60.0% |
| salah | 6 | 100.0% | 66.7% |
| janazah | 1 | 100.0% | 100.0% |
| sawm | 4 | 100.0% | 75.0% |
| zakat | 3 | 66.7% | 66.7% |
| hajj | 2 | 100.0% | 50.0% |
| nikah | 2 | 100.0% | 50.0% |
| talaq | 2 | 100.0% | 50.0% |
| inheritance | 1 | 100.0% | 0.0% |
| business | 1 | 100.0% | 100.0% |
| food | 2 | 100.0% | 50.0% |
| dress | 2 | 100.0% | 100.0% |
| recreation | 1 | 100.0% | 0.0% |
| crimes | 1 | 100.0% | 100.0% |
| conduct | 1 | 100.0% | 0.0% |

Worst failures (new, no relevant result):

| query | madhhabs with any result | top label (first school with results) |
|---|---|---|
| کیا تجارتی مال پر زکوٰۃ جائز ہے | 0 |  |

## arabic (73 queries)

| Measure | new | old |
|---|---|---|
| No results in any madhhab | 0.0% | 0.0% |
| Relevant top-3 in at least one madhhab | 97.3% | 97.3% |
| Madhhabs with relevant top-3 (avg of 4) | 3.70 | 3.70 |
| Median local time per query (ms) | 1778 | 1935 |

| style | n | new relevant | old relevant |
|---|---|---|---|
| keywords | 25 | 92.0% | 92.0% |
| hukm | 24 | 100.0% | 100.0% |
| school | 24 | 100.0% | 100.0% |

| topic | n | new relevant | old relevant |
|---|---|---|---|
| taharah | 12 | 100.0% | 100.0% |
| salah | 10 | 100.0% | 100.0% |
| janazah | 2 | 100.0% | 100.0% |
| sawm | 5 | 100.0% | 100.0% |
| zakat | 4 | 75.0% | 75.0% |
| hajj | 4 | 100.0% | 100.0% |
| nikah | 4 | 75.0% | 75.0% |
| talaq | 3 | 100.0% | 100.0% |
| inheritance | 2 | 100.0% | 100.0% |
| business | 7 | 100.0% | 100.0% |
| food | 4 | 100.0% | 100.0% |
| oaths | 1 | 100.0% | 100.0% |
| dress | 4 | 100.0% | 100.0% |
| recreation | 3 | 100.0% | 100.0% |
| crimes | 3 | 100.0% | 100.0% |
| judiciary | 1 | 100.0% | 100.0% |
| jihad | 1 | 100.0% | 100.0% |
| conduct | 3 | 100.0% | 100.0% |

Worst failures (new, no relevant result):

| query | madhhabs with any result | top label (first school with results) |
|---|---|---|
| زكاة دين | 4 | هل في الخيل زكاة؟ |

