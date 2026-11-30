# Search understanding evaluation (offline)

Generated 2026-11-30T08:20Z by scripts/eval_understanding.mjs.

**ok** = all expected Arabic concepts searched and no extra word groups (search needs every group in one label, so extra groups usually lose results).

## English (2741 queries)

| Measure | Result |
|---|---|
| All words recognised | 99.4% |
| Expected concepts searched | 98.3% |
| Read exactly as intended (ok) | 87.8% |

| style | n | recognised | covered | ok |
|---|---|---|---|---|
| halal | 71 | 100.0% | 97.2% | 81.7% |
| permissible | 71 | 100.0% | 97.2% | 81.7% |
| question | 241 | 100.0% | 97.9% | 82.6% |
| question_lowercase | 241 | 100.0% | 97.9% | 82.6% |
| school_question | 241 | 100.0% | 97.9% | 82.6% |
| misspelling | 234 | 93.2% | 96.6% | 88.9% |
| keywords | 266 | 100.0% | 98.9% | 89.1% |
| four_madhhabs | 241 | 100.0% | 98.8% | 90.0% |
| school | 241 | 100.0% | 98.8% | 90.0% |
| compare | 241 | 100.0% | 98.8% | 90.0% |
| in_islam | 241 | 100.0% | 98.8% | 90.0% |
| ruling | 241 | 100.0% | 98.8% | 90.0% |
| spelling_variant | 171 | 100.0% | 98.8% | 95.3% |

| topic | n | recognised | covered | ok |
|---|---|---|---|---|
| dress | 137 | 100.0% | 100.0% | 65.7% |
| janazah | 80 | 100.0% | 100.0% | 70.0% |
| salah | 394 | 99.2% | 97.0% | 80.7% |
| inheritance | 70 | 100.0% | 100.0% | 81.4% |
| talaq | 122 | 99.2% | 100.0% | 83.6% |
| food | 158 | 100.0% | 98.1% | 85.4% |
| nikah | 153 | 99.3% | 95.4% | 86.9% |
| taharah | 444 | 99.8% | 97.1% | 88.3% |
| crimes | 90 | 98.9% | 95.6% | 88.9% |
| business | 223 | 99.1% | 99.1% | 89.7% |
| jihad | 40 | 100.0% | 100.0% | 92.5% |
| recreation | 131 | 100.0% | 100.0% | 93.1% |
| conduct | 114 | 98.2% | 100.0% | 94.7% |
| hajj | 137 | 97.1% | 96.4% | 96.4% |
| zakat | 157 | 100.0% | 100.0% | 98.1% |
| sawm | 217 | 99.5% | 99.5% | 99.5% |
| oaths | 44 | 100.0% | 100.0% | 100.0% |
| judiciary | 30 | 100.0% | 100.0% | 100.0% |

Most frequent unrecognised words: withot (2), wet (1), drem (1), sayig (1), persn (1), walkig (1), front (1), makig (1), betwen (1), someoe (1), coitus (1), interrupts (1), rulig (1), takig (1), lost (1), self (1), defene (1), allowd (1), opposie (1), gender (1)

Most frequent extra word groups: فرض/نصيب/سهم (13), غسل/اغتسال (12), مصحف/قران (12), جنازه/جناءز/ميت (12), زياده (12), فضه (12), حلق (12), شعر (12), سجود/سجده (11), رجل/رجال/زوج (11), خف/خفين/جورب (10), نسيان/ناسي/ناسيا (10), خلف/ماموم (10), امام/امام (10), ركعه/ركعات (10), فجر/صبح (10), صغير/صغيره/صبي (10), معلم/معلمه (10), خمر/مسكر (10), قراءه/يقرا/تلاوه (8), قاعد/جلوس/قعود (7), عقد (7), ماء/مياه (6), يمين/ايمان/حلف (6), اجنبيه/اجنبي (6)

Sample failures:

| query | not recognised | missing concept? | extra groups |
|---|---|---|---|
| is it halal to wipe over socks instead of washing feet |  |  | غسل; رجل/رجلين/قدم |
| According to the Maliki madhhab, how long can you wipe over leather socks? |  |  | خف/خفين/جورب |
| is ghusl required after a wet dream |  |  | غسل/اغتسال |
| wet dream ghusal |  |  | غسل/اغتسال |
| According to the Maliki madhhab, can I make tayammum because the water is too cold? |  |  | ماء/مياه |
| is it halal to keep a dog at home |  |  | دار/بيت/مسكن |
| According to the Shafi'i madhhab, can used water be used for wudu? |  | yes |  |
| Is cleaning with stones enough instead of water? |  |  | ماء/مياه |
| What do the four madhhabs say about sajdah sahw? |  |  | سجود/سجده |
| forgot first tashahhud |  |  | نسيان/ناسي/ناسيا |
| forgot first tashahhud in islam |  |  | نسيان/ناسي/ناسيا |
| According to the Shafi'i madhhab, should the follower recite Fatiha behind the imam? |  |  | قراءه/يقرا/تلاوه |
| What do the four madhhabs say about praying behind sinful imam? |  |  | خلف/ماموم; امام/امام |
| tarawih rakats |  |  | ركعه/ركعات |
| tarawih rakats in islam |  |  | ركعه/ركعات |
| Is the prayer for greeting the mosque sunnah? |  | yes |  |
| ruling on tahiyyatul masjid |  | yes |  |
| Is qunut recited in fajr? |  |  | قراءه/يقرا/تلاوه; فجر/صبح |
| ruling on qunut in fajr |  |  | فجر/صبح |
| According to the Hanafi madhhab, does reciting the Quran benefit the deceased? |  |  | مصحف/قران; منفعه/نفع |
| janazah in absentia |  |  | جنازه/جناءز/ميت |
| janazah in absentia in islam |  |  | جنازه/جناءز/ميت |
| is zakat due on money owed to me |  |  | نقود/دراهم/دنانير |
| marrying two sisters |  | yes |  |
| When does breastfeeding create a marriage prohibition? |  |  | محظورات/محظور |
| hanafi view on conditions in marriage contract |  |  | عقد |
| Do three divorces in one sitting count as three? |  |  | قاعد/جلوس/قعود |
| maliki view on child custody |  |  | صغير/صغيره/صبي |
| What do the four madhhabs say about ila oath? |  |  | يمين/ايمان/حلف |
| what is the wife's share of inheritance |  |  | فرض/نصيب/سهم |

## Urdu (336 queries)

| Measure | Result |
|---|---|
| All words recognised | 91.4% |
| Expected concepts searched | 94.0% |
| Read exactly as intended (ok) | 77.1% |

| style | n | recognised | covered | ok |
|---|---|---|---|---|
| کیا X جائز ہے | 84 | 91.7% | 94.0% | 76.2% |
| X | 84 | 90.5% | 94.0% | 77.4% |
| X کا حکم | 84 | 91.7% | 94.0% | 77.4% |
| X حنفی مسلک | 84 | 91.7% | 94.0% | 77.4% |

| topic | n | recognised | covered | ok |
|---|---|---|---|---|
| talaq | 24 | 66.7% | 83.3% | 50.0% |
| inheritance | 8 | 100.0% | 100.0% | 50.0% |
| food | 16 | 100.0% | 100.0% | 50.0% |
| zakat | 32 | 100.0% | 75.0% | 62.5% |
| salah | 60 | 73.3% | 86.7% | 66.7% |
| conduct | 12 | 100.0% | 100.0% | 66.7% |
| nikah | 16 | 100.0% | 100.0% | 75.0% |
| hajj | 20 | 100.0% | 100.0% | 80.0% |
| dress | 20 | 100.0% | 100.0% | 80.0% |
| taharah | 48 | 97.9% | 100.0% | 91.7% |
| sawm | 36 | 88.9% | 100.0% | 97.2% |
| janazah | 12 | 100.0% | 100.0% | 100.0% |
| business | 12 | 100.0% | 100.0% | 100.0% |
| oaths | 4 | 100.0% | 100.0% | 100.0% |
| recreation | 12 | 100.0% | 100.0% | 100.0% |
| crimes | 4 | 100.0% | 100.0% | 100.0% |

Most frequent unrecognised words: فاتحہ (4), رفع (4), آمین (4), تراویح (4), رکعات (4), جماع (4), مجلس (4), بچوں (4), نجس (1)

Most frequent extra word groups: شرب/شارب (8), نجاسه/نجس (4), سجود/سجده (4), جهر (4), ركعات (4), مال/اموال (4), قرض (4), حج (4), اقل (4), مجلس (4), بچون (4), فرض/نصيب/سهم (4), ماشيه/ابل/بقر (4), حلق (4), حلال/يحل/يجوز (2)

Sample failures:

| query | not recognised | missing concept? | extra groups |
|---|---|---|---|
| کتا ناپاک |  |  | نجاسه/نجس |
| قضا نمازیں حنفی مسلک |  | yes |  |
| کیا آمین بالجہر جائز ہے | آمین |  | جهر |
| جماعت سے نماز کا حکم |  | yes |  |
| تجارتی مال پر زکوٰۃ حنفی مسلک |  |  | مال/اموال |
| کیا صدقہ فطر کی مقدار جائز ہے |  | yes |  |
| کم سے کم مہر کا حکم |  |  | اقل |
| طلاق کی عدت |  | yes |  |
| بچوں کی پرورش حنفی مسلک | بچوں |  | بچون |
| کیا سمندری جانور حلال جائز ہے |  |  | ماشيه/ابل/بقر |
| داڑھی منڈوانا کا حکم |  |  | حلق |

## Arabic (723 queries)

| Measure | Result |
|---|---|
| All words recognised | 100.0% |
| Expected concepts searched | 99.2% |
| Read exactly as intended (ok) | 99.2% |

| style | n | recognised | covered | ok |
|---|---|---|---|---|
| keywords | 241 | 100.0% | 99.2% | 99.2% |
| hukm | 241 | 100.0% | 99.2% | 99.2% |
| school | 241 | 100.0% | 99.2% | 99.2% |

| topic | n | recognised | covered | ok |
|---|---|---|---|---|
| zakat | 39 | 100.0% | 92.3% | 92.3% |
| nikah | 42 | 100.0% | 92.9% | 92.9% |
| taharah | 111 | 100.0% | 100.0% | 100.0% |
| salah | 102 | 100.0% | 100.0% | 100.0% |
| janazah | 21 | 100.0% | 100.0% | 100.0% |
| sawm | 54 | 100.0% | 100.0% | 100.0% |
| hajj | 36 | 100.0% | 100.0% | 100.0% |
| talaq | 33 | 100.0% | 100.0% | 100.0% |
| inheritance | 21 | 100.0% | 100.0% | 100.0% |
| business | 63 | 100.0% | 100.0% | 100.0% |
| food | 42 | 100.0% | 100.0% | 100.0% |
| oaths | 12 | 100.0% | 100.0% | 100.0% |
| dress | 36 | 100.0% | 100.0% | 100.0% |
| recreation | 33 | 100.0% | 100.0% | 100.0% |
| crimes | 27 | 100.0% | 100.0% | 100.0% |
| judiciary | 9 | 100.0% | 100.0% | 100.0% |
| jihad | 12 | 100.0% | 100.0% | 100.0% |
| conduct | 30 | 100.0% | 100.0% | 100.0% |

Most frequent unrecognised words: 

Most frequent extra word groups: يمين/ايمان (3)

Sample failures:

| query | not recognised | missing concept? | extra groups |
|---|---|---|---|
| زكاة دين |  | yes |  |

