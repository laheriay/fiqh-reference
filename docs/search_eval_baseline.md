# Search understanding evaluation (offline)

Generated 2026-11-30T08:13Z by scripts/eval_understanding.mjs.

**ok** = all expected Arabic concepts searched and no extra word groups (search needs every group in one label, so extra groups usually lose results).

## English (2741 queries)

| Measure | Result |
|---|---|
| All words recognised | 17.8% |
| Expected concepts searched | 37.2% |
| Read exactly as intended (ok) | 25.4% |

| style | n | recognised | covered | ok |
|---|---|---|---|---|
| halal | 71 | 16.9% | 46.5% | 0.0% |
| permissible | 71 | 16.9% | 46.5% | 0.0% |
| misspelling | 234 | 0.4% | 17.1% | 15.4% |
| spelling_variant | 171 | 23.4% | 29.8% | 19.9% |
| question | 241 | 14.5% | 37.3% | 22.8% |
| question_lowercase | 241 | 14.5% | 37.3% | 22.8% |
| school_question | 241 | 14.5% | 37.3% | 22.8% |
| four_madhhabs | 241 | 25.3% | 39.8% | 31.1% |
| school | 241 | 25.3% | 39.8% | 31.1% |
| compare | 241 | 0.0% | 39.8% | 31.1% |
| in_islam | 241 | 25.3% | 39.8% | 31.1% |
| ruling | 241 | 25.3% | 39.8% | 31.1% |
| keywords | 266 | 27.4% | 42.1% | 32.7% |

| topic | n | recognised | covered | ok |
|---|---|---|---|---|
| janazah | 80 | 0.0% | 8.8% | 8.8% |
| salah | 394 | 15.0% | 23.1% | 9.9% |
| food | 158 | 4.4% | 16.5% | 12.0% |
| inheritance | 70 | 0.0% | 12.9% | 12.9% |
| taharah | 444 | 19.1% | 34.5% | 13.1% |
| crimes | 90 | 23.3% | 35.6% | 15.6% |
| jihad | 40 | 0.0% | 22.5% | 22.5% |
| talaq | 122 | 23.8% | 33.6% | 26.2% |
| sawm | 217 | 15.7% | 31.8% | 27.2% |
| dress | 137 | 17.5% | 65.7% | 28.5% |
| business | 223 | 17.9% | 37.7% | 30.0% |
| nikah | 153 | 17.6% | 37.3% | 34.0% |
| zakat | 157 | 24.2% | 44.6% | 42.7% |
| oaths | 44 | 6.8% | 50.0% | 43.2% |
| hajj | 137 | 11.7% | 46.7% | 45.3% |
| recreation | 131 | 50.4% | 77.1% | 47.3% |
| conduct | 114 | 28.9% | 65.8% | 56.1% |
| judiciary | 30 | 16.7% | 63.3% | 63.3% |

Most frequent unrecognised words: between (260), difference (241), conditions (52), missed (46), obligatory (42), sunnah (41), must (36), hands (36), animal (35), minimum (33), time (30), fajr (29), praying (28), person (27), impure (25), required (24), graves (24), miswak (23), wajib (23), taking (23), intention (22), behind (22), back (22), maximum (21), used (21), rakats (21), non (21), menstruating (20), up (20), mahram (20), share (20), swearing (20), over (19), reciting (19), pray (19), dead (19), contract (19), price (19), drinking (19), al (18)

Most frequent extra word groups: حلال/يحل/مباح (170), صلاه/صلوات/صلات (161), امراه/نساء/زوجه (133), وضوء/توضا/الطهاره (130), طعام/اكل/اكل (64), صوم/صيام/صاءم (63), رجل/رجال/زوج (39), حرام/يحرم/تحريم (37), ينقض/ينتقض/تنتقض (36), لحم (36), زكاه/زكات (27), لعب/لهو/ملاهي (27), نكاح/زواج/تزويج (25), رمضان (22), ميراث/ارث/ارث (22), تجاره/عروض (22), حد/حدود/تعزير (21), بيع/شراء (17), سلام (13), حج (13), طلاق (12), شعر (12), عياده/مريض (11), مصحف/قران (11), جنازه/جناءز/ميت (11)

Sample failures:

| query | not recognised | missing concept? | extra groups |
|---|---|---|---|
| touching wife wudu |  |  | امراه/نساء/زوجه |
| hanafi view on touching wife wudu |  |  | امراه/نساء/زوجه |
| touchig wife wudu | touchig | yes | امراه/نساء/زوجه |
| difference between maliki and shafi'i on touching private parts wudu | difference, between, private, parts | yes | وضوء/توضا/الطهاره |
| vomiting wudu |  |  | وضوء/توضا/الطهاره |
| vomiting wudu in islam |  |  | وضوء/توضا/الطهاره |
| Does sleeping break wudu? |  |  | ينقض/ينتقض/تنتقض; وضوء/توضا/الطهاره |
| ruling on sleeping breaks wudu |  |  | ينقض/ينتقض/تنتقض; وضوء/توضا/الطهاره |
| What do the four madhhabs say about laughing in salah wudu? | laughing | yes | صلاه/صلوات/صلات; وضوء/توضا/الطهاره |
| laughing in salat wudu | laughing | yes | صلاه/صلوات/صلات; وضوء/توضا/الطهاره |
| According to the Shafi'i madhhab, does eating camel meat break wudu? | camel | yes | طعام/اكل/اكل; ينقض/ينتقض/تنتقض; وضوء/توضا/الطهاره |
| nail polish wudu | polish |  | وضوء/توضا/الطهاره |
| According to the Hanbali madhhab, is wudu valid with nail polish on? | polish |  | وضوء/توضا/الطهاره |
| wiping over socks |  | yes |  |
| According to the Hanafi madhhab, can I wipe over my socks in wudu? | over |  | وضوء/توضا/الطهاره |
| how long can you wipe over leather socks | long, over | yes | خف/خفين/جورب |
| duratin wiping khuffs | duratin | yes | خف/خفين/جورب |
| difference between shafi'i and hanbali on wiping head wudu | difference, between, head | yes | وضوء/توضا/الطهاره |
| niyyah wudu | niyyah | yes |  |
| intention for wudu in islam | intention | yes |  |
| is following the order obligatory in wudu | following, order, obligatory | yes | وضوء/توضا/الطهاره |
| sequence in wudhu | sequence | yes | وضوء/توضا/الطهاره |
| is it halal to use a miswak | use, miswak | yes | حلال/يحل/مباح |
| ruling on miswak sunnah | miswak, sunnah | yes |  |
| According to the Shafi'i madhhab, what makes ghusl obligatory? | makes, obligatory | yes |  |
| wet dream ghusl | wet, dream | yes | غسل/اغتسال |
| wet dream ghusl in islam | wet, dream | yes | غسل/اغتسال |
| how do you perform ghusl after janabah | perform, janabah | yes |  |
| ghusal janabah | ghusal, janabah | yes |  |
| Is it permissible to touch the Quran without wudu? |  |  | حلال/يحل/مباح; وضوء/توضا/الطهاره |

## Urdu (336 queries)

| Measure | Result |
|---|---|
| All words recognised | 35.7% |
| Expected concepts searched | 64.3% |
| Read exactly as intended (ok) | 16.1% |

| style | n | recognised | covered | ok |
|---|---|---|---|---|
| کیا X جائز ہے | 84 | 35.7% | 64.3% | 0.0% |
| X | 84 | 35.7% | 64.3% | 21.4% |
| X کا حکم | 84 | 35.7% | 64.3% | 21.4% |
| X حنفی مسلک | 84 | 35.7% | 64.3% | 21.4% |

| topic | n | recognised | covered | ok |
|---|---|---|---|---|
| hajj | 20 | 0.0% | 60.0% | 0.0% |
| inheritance | 8 | 0.0% | 50.0% | 0.0% |
| food | 16 | 25.0% | 75.0% | 0.0% |
| oaths | 4 | 0.0% | 100.0% | 0.0% |
| crimes | 4 | 100.0% | 100.0% | 0.0% |
| conduct | 12 | 0.0% | 66.7% | 0.0% |
| sawm | 36 | 11.1% | 33.3% | 8.3% |
| taharah | 48 | 64.6% | 75.0% | 12.5% |
| talaq | 24 | 33.3% | 50.0% | 12.5% |
| salah | 60 | 28.3% | 60.0% | 15.0% |
| business | 12 | 33.3% | 66.7% | 25.0% |
| recreation | 12 | 66.7% | 100.0% | 25.0% |
| zakat | 32 | 37.5% | 50.0% | 28.1% |
| dress | 20 | 60.0% | 100.0% | 30.0% |
| nikah | 16 | 50.0% | 75.0% | 37.5% |
| janazah | 12 | 66.7% | 66.7% | 50.0% |

Most frequent unrecognised words: قضا (12), شرائط (12), واجب (11), والی (8), توڑنے (8), کم (8), حصہ (8), پینا (8), نکلنے (4), فرض (4), حائضہ (4), دو (4), مسافت (4), پیچھے (4), فاتحہ (4), رفع (4), یدین (4), آمین (4), بالجہر (4), امامت (4), تراویح (4), رکعات (4), بات (4), قبرستان (4), جانا (4), چیزیں (4), بھول (4), انجکشن (4), بوسہ (4), جماع (4), حاملہ (4), زیور (4), مال (4), مستحق (4), رشتہ (4), داروں (4), مقدار (4), پابندیاں (4), محرم (4), عیسائی (4)

Most frequent extra word groups: حلال/يحل/يجوز (92), امراه/نساء/انثي (20), وضوء/توضا/الطهاره (12), قضا (12), صلاه/صلوات/صلات (12), شراءط (12), صوم/صيام/صاءم (12), زوجه/امراه (8), والي (8), توڑني (8), واجب (8), كم (8), حصه (8), ماشيه/ابل/بقر (8), پينا (8), نكلني (4), ذهب (4), فرض (4), حاءضه (4), نجاسه/نجس (4), دو (4), مسافت (4), سجود/سجده (4), پيچهي (4), بالجهر (4)

Sample failures:

| query | not recognised | missing concept? | extra groups |
|---|---|---|---|
| بیوی کو چھونے سے وضو |  |  | زوجه/امراه |
| خون نکلنے سے وضو حنفی مسلک | نکلنے |  | نكلني |
| کیا سونے سے وضو جائز ہے |  | yes | ذهب; وضوء/توضا/الطهاره; حلال/يحل/يجوز |
| بغیر وضو قرآن چھونا |  |  | وضوء/توضا/الطهاره |
| تیمم کب جائز ہے حنفی مسلک |  |  | حلال/يحل/يجوز |
| کیا حائضہ عورت مسجد جائز ہے | حائضہ | yes | حاءضه; امراه/نساء/انثي; حلال/يحل/يجوز |
| سفر میں دو نمازیں جمع کرنا | دو |  | دو |
| قصر نماز کی مسافت حنفی مسلک | مسافت | yes | صلاه/صلوات/صلات; مسافت |
| کیا سجدہ سہو جائز ہے |  |  | سجود/سجده; حلال/يحل/يجوز |
| آمین بالجہر | آمین, بالجہر |  | بالجهر |
| عورت کی امامت حنفی مسلک | امامت | yes | امامت |
| تراویح کی رکعات | تراویح, رکعات |  | ركعات |
| جماعت سے نماز حنفی مسلک |  | yes | صلاه/صلوات/صلات |
| کیا مریض کی نماز جائز ہے |  |  | صلاه/صلوات/صلات; حلال/يحل/يجوز |
| عورتوں کا قبرستان جانا حنفی مسلک | قبرستان, جانا | yes | امراه/نساء/انثي; قبرستان; جانا |
| کیا روزے میں بھول کر کھانا جائز ہے | بھول | yes | صوم/صيام/صاءم; بهول; طعام/اكل; حلال/يحل/يجوز |
| روزے میں بیوی کو بوسہ کا حکم | بوسہ | yes | زوجه/امراه; بوسه |
| کیا مسافر کا روزہ جائز ہے |  |  | حلال/يحل/يجوز |
| کیا روزوں کی قضا جائز ہے | قضا | yes | قضا; حلال/يحل/يجوز |
| کیا چاندی کا نصاب جائز ہے |  |  | حلال/يحل/يجوز |
| کیا تجارتی مال پر زکوٰۃ جائز ہے | مال |  | مال; حلال/يحل/يجوز |
| رشتہ داروں کو زکوٰۃ | رشتہ, داروں | yes | رشته; دارون |
| صدقہ فطر کی مقدار حنفی مسلک | مقدار | yes | مقدار |
| کیا احرام کی پابندیاں جائز ہے | پابندیاں | yes | پابنديان; حلال/يحل/يجوز |
| عمرہ واجب کا حکم | واجب |  | واجب |
| کیا نکاح میں ولی جائز ہے |  |  | حلال/يحل/يجوز |
| عیسائی عورت سے نکاح کا حکم | عیسائی | yes | عيساءي; امراه/نساء/انثي; نكاح/زواج/تزويج |
| غصے میں طلاق | غصے | yes | غصي |
| کیا طلاق کی عدت جائز ہے |  | yes | طلاق; حلال/يحل/يجوز |
| بچوں کی پرورش کا حکم | بچوں |  | بچون |

## Arabic (723 queries)

| Measure | Result |
|---|---|
| All words recognised | 99.6% |
| Expected concepts searched | 98.8% |
| Read exactly as intended (ok) | 98.8% |

| style | n | recognised | covered | ok |
|---|---|---|---|---|
| keywords | 241 | 99.6% | 98.8% | 98.8% |
| hukm | 241 | 99.6% | 98.8% | 98.8% |
| school | 241 | 99.6% | 98.8% | 98.8% |

| topic | n | recognised | covered | ok |
|---|---|---|---|---|
| nikah | 42 | 92.9% | 85.7% | 85.7% |
| zakat | 39 | 100.0% | 92.3% | 92.3% |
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

Most frequent unrecognised words: نكاح (3)

Most frequent extra word groups: قمار/ميسر/رهان (3), يمين/ايمان (3)

Sample failures:

| query | not recognised | missing concept? | extra groups |
|---|---|---|---|
| زكاة دين |  | yes |  |
| ما حكم قسم |  | yes | يمين/ايمان |

