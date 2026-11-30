// English → Arabic fiqh search glossary (v0.2.3).
// Deterministic and transparent: each English concept maps to Arabic words used in
// the encyclopaedias' question labels. A label matches a concept if ANY of its Arabic
// alternatives matches as a whole word (prefixes/endings allowed by engine.wordMatches).
// Scholarly corrections to this list are welcome: support@fiqhreference.org

const G = [
  // Purification
  [["wudu", "wudhu", "wuzu", "wudoo", "ablution", "ablutions"], ["وضوء", "توضأ", "الطهارة"], { context: true }],
  [["ghusl", "ritual bath", "bath", "bathing"], ["غسل", "اغتسال"]],
  [["tayammum", "dry ablution"], ["تيمم"]],
  [["purification", "taharah", "tahaarah", "purity"], ["طهارة", "تطهير"], { context: true }],
  [["impurity", "najasah", "najis", "filth", "impure", "unclean", "najaasah"], ["نجاسة", "نجس"], { context: true }],
  [["water"], ["ماء", "مياه"]],
  [["socks", "khuff", "khuffain", "leather socks"], ["خف", "خفين", "جورب"]],
  [["wipe", "wiping", "masah", "masah"], ["مسح"]],
  [["menstruation", "menses", "period", "periods", "haid", "hayd", "haiz", "haidh", "menstruating", "menstruate", "menstrual"], ["حيض", "حائض"]],
  [["postnatal", "nifas", "postpartum"], ["نفاس", "نفساء"]],
  [["istihada", "istihadah", "irregular bleeding"], ["استحاضة", "مستحاضة"]],
  [["blood", "bleeding"], ["دم"]],
  [["vomit", "vomiting"], ["قيء"]],
  [["sleep", "sleeping"], ["نوم"]],
  [["urine"], ["بول"]],
  [["wind", "flatulence"], ["ريح"]],
  // Nullifiers and states
  [["break", "breaks", "breaking", "invalidate", "invalidates", "invalidating", "nullify", "nullifies", "nullifier", "nullifiers", "void", "spoil", "spoils"],
   ["ينقض", "ينتقض", "تنتقض", "انتقض", "نقض", "نواقض", "انتقاض", "يبطل", "تبطل", "بطلان", "يفسد", "تفسد", "مفسدات", "مبطلات"], { context: true }],
  [["touch", "touches", "touching", "contact"], ["مس", "لمس", "ملامسة", "يمس", "مسها", "لمسها"]],
  [["woman", "women", "wife", "wives", "female"], ["امرأة", "نساء", "زوجة", "أنثى"], { context: true }],
  [["man", "men", "husband", "male"], ["رجل", "رجال", "زوج", "ذكر"], { context: true }],
  [["desire", "lust", "pleasure"], ["شهوة", "لذة"]],
  [["barrier", "cloth"], ["حائل"]],
  [["hair"], ["شعر"]],
  [["nail", "nails"], ["ظفر", "أظفار"]],
  [["child", "children", "minor", "baby", "infant", "boy", "boys"], ["صغير", "صغيرة", "صبي", "غلام", "طفل", "رضيع"]],
  [["quran", "koran", "mushaf"], ["مصحف", "قرآن"]],
  // Prayer
  [["prayer", "prayers", "salah", "salaah", "salat", "namaz", "namaaz", "pray", "prays", "praying", "prayed"], ["صلاة", "صلوات", "صلات"], { context: true }],
  [["combine", "combining", "joining", "jam"], ["جمع"]],
  [["travel", "travelling", "traveling", "traveller", "traveler", "journey", "safar", "musafir"], ["سفر", "مسافر"]],
  [["shorten", "shortening", "qasr", "short"], ["قصر"]],
  [["friday", "jumuah", "jumua", "jummah", "jumu'ah"], ["جمعة"]],
  [["eid"], ["عيد", "عيدين"]],
  [["funeral", "janazah", "janaza"], ["جنازة", "جنائز", "ميت"]],
  [["witr", "vitr", "witar", "wittr"], ["وتر"]],
  [["qiblah", "qibla"], ["قبلة"]],
  [["imam"], ["إمام", "امام"]],
  [["congregation", "jamaah", "jamaat", "congregational"], ["جماعة"]],
  [["mosque", "masjid"], ["مسجد"]],
  [["prostration", "sajdah", "sujud"], ["سجود", "سجدة"]],
  [["forgetfulness", "sahw"], ["سهو"]],
  // Fasting
  [["fast", "fasting", "sawm", "siyam", "roza", "fasts"], ["صوم", "صيام", "صائم"], { context: true }],
  [["ramadan", "ramadhan", "ramzan"], ["رمضان"], { context: true }],
  [["itikaf", "i'tikaf", "seclusion"], ["اعتكاف"]],
  [["fidyah", "fidya"], ["فدية"]],
  [["kaffarah", "kaffara", "expiation"], ["كفارة"]],
  // Zakat
  [["zakat", "zakah", "zakaat", "zakaah", "zakaat"], ["زكاة", "زكات"], { context: true }],
  [["business", "trade", "trading", "merchandise", "stock", "inventory", "goods"], ["تجارة", "عروض"], { context: true }],
  [["gold"], ["ذهب"]],
  [["silver"], ["فضة"]],
  [["nisab", "nisaab"], ["نصاب"]],
  [["livestock", "cattle", "camels", "sheep", "goats"], ["ماشية", "إبل", "بقر", "غنم", "أنعام"]],
  [["crops", "harvest", "produce"], ["زروع", "ثمار"]],
  [["fitr", "fitrah", "sadaqatul fitr"], ["فطر"]],
  // Hajj
  [["hajj", "haj", "pilgrimage"], ["حج"], { context: true }],
  [["umrah", "umra"], ["عمرة"]],
  [["ihram"], ["إحرام", "احرام", "محرم"]],
  [["tawaf", "circumambulation"], ["طواف"]],
  [["sai", "sa'i", "sa'ee"], ["سعي"]],
  [["arafah", "arafat"], ["عرفة", "عرفات"]],
  [["sacrifice", "qurbani", "udhiyah", "udhiya"], ["أضحية", "اضحية", "هدي"]],
  // Family
  [["marriage", "nikah", "nikaah", "marry", "married", "marrying", "wedding"], ["نكاح", "زواج", "تزويج"], { context: true }],
  [["divorce", "divorced", "divorcing", "talaq", "talaaq", "talak"], ["طلاق", "مطلقة"], { context: true }],
  [["triple", "three"], ["ثلاث"]],
  [["khula", "khul"], ["خلع"]],
  [["iddah", "iddat", "waiting period"], ["عدة"]],
  [["mahr", "mehr", "mahar", "meher", "dowry"], ["مهر", "صداق"]],
  [["guardian", "wali"], ["ولي", "ولاية"]],
  [["breastfeeding", "suckling", "rada"], ["رضاع", "رضاعة"]],
  [["custody", "hadanah"], ["حضانة"]],
  [["maintenance", "nafaqah", "nafaqa"], ["نفقة"]],
  // Inheritance
  [["inheritance", "inherit", "inherits", "inheriting", "estate", "heir", "heirs", "mirath"], ["ميراث", "إرث", "ارث", "ورثة", "تركة", "وارث"], { context: true }],
  [["bequest", "will", "wasiyyah"], ["وصية"]],
  [["waqf", "endowment"], ["وقف"]],
  // Transactions
  [["sale", "sell", "selling", "buy", "buying", "purchase"], ["بيع", "شراء"], { context: true }],
  [["interest", "usury", "riba"], ["ربا"]],
  [["loan", "lending", "borrow"], ["قرض"]],
  [["debt", "debts", "owed", "owes", "owe", "debtor"], ["دين", "ديون"]],
  [["partnership", "shirkah"], ["شركة"]],
  [["rent", "rental", "renting", "lease", "hire", "hiring", "ijarah", "ijara"], ["إجارة", "اجارة"]],
  [["pledge", "collateral", "mortgage"], ["رهن"]],
  [["gift", "hibah"], ["هبة"]],
  // Food
  [["food", "eat", "eating", "eats", "ate", "eaten"], ["طعام", "أكل", "اكل"], { context: true }],
  [["meat"], ["لحم"], { context: true }],
  [["slaughter", "slaughtered", "slaughtering", "zabiha", "zabihah", "dhabiha"], ["ذبح", "ذبيحة", "ذكاة", "تذكية"]],
  [["halal", "permissible", "lawful"], ["حلال", "يحل", "مباح"], { context: true }],
  [["haram", "forbidden", "prohibited", "unlawful"], ["حرام", "يحرم", "تحريم", "نهي", "منهي", "ينهى"], { context: true }],
  [["alcohol", "wine", "intoxicant", "intoxicants", "beer", "liquor"], ["خمر", "مسكر"]],
  [["hunting", "hunt"], ["صيد"]],
  [["dog", "dogs"], ["كلب"]],
  [["pig", "pork", "swine"], ["خنزير"]],
  // Everyday conduct, recreation and social questions (v0.2.5)
  [["chess"], ["شطرنج"]],
  [["backgammon", "nard", "dice"], ["نرد", "نردشير"]],
  [["play", "plays", "playing", "game", "games", "gaming", "sport", "sports", "recreation", "entertainment"], ["لعب", "لهو", "ملاهي"], { context: true }],
  [["gambling", "gamble", "betting", "bet", "bets", "lottery", "wager"], ["قمار", "ميسر", "رهان"]],
  [["music", "musical", "instrument", "instruments"], ["معازف", "غناء", "ملاهي", "مزامير", "طبل", "دف"]],
  [["singing", "song", "songs", "sing", "nasheed"], ["غناء", "سماع"]],
  [["dance", "dancing"], ["رقص"]],
  [["picture", "pictures", "image", "images", "photo", "photos", "photograph", "photography", "drawing", "statue", "statues"], ["تصوير", "صورة", "صور", "تمثال", "تماثيل"]],
  [["beard", "beards"], ["لحية", "لحى"]],
  [["moustache", "mustache"], ["شارب"]],
  [["tattoo", "tattoos", "tattooing"], ["وشم", "واشمة"]],
  [["dye", "dyeing", "henna"], ["خضاب", "صبغ", "حناء"]],
  [["perfume", "scent", "fragrance", "itr", "attar"], ["طيب"]],
  [["ring", "rings"], ["خاتم"]],
  [["smoking", "smoke", "tobacco", "cigarette", "cigarettes"], ["دخان", "تبغ", "تتن"]],
  [["greeting", "greetings", "salam", "salaam"], ["سلام"]],
  [["lying", "lie", "lies"], ["كذب"]],
  [["backbiting", "gheebah", "ghibah"], ["غيبة"]],
  [["cat", "cats"], ["هرة", "سنور"]],
  [["racing", "race", "competition"], ["سباق", "مسابقة"]],
  [["swimming"], ["سباحة"]],
  [["archery", "shooting"], ["رمي"]],
  [["jihad"], ["جهاد"]],
  [["apostasy", "apostate", "murtad"], ["ردة", "مرتد"]],
  [["theft", "stealing", "steal", "thief"], ["سرقة", "سارق"]],
  [["adultery", "fornication", "zina"], ["زنا"]],
  [["punishment", "punishments", "hadd", "hudud"], ["حد", "حدود", "تعزير"], { context: true }],
  [["testimony", "witness", "witnesses"], ["شهادة", "شاهد"]],
  [["judge", "court", "judgement", "qadi"], ["قضاء", "قاضي"]],
  [["agency", "agent", "proxy", "wakalah"], ["وكالة", "وكيل"]],
  [["guarantee", "surety", "kafalah"], ["كفالة", "ضمان"]],
  [["visiting", "visit", "visits"], ["عيادة", "زيارة"]],
  [["neighbour", "neighbor", "neighbours"], ["جار"]],
  [["parents", "mother", "father"], ["والدين", "أم", "أب"]],

  // v0.3.0 — vocabulary from the 2,741-query evaluation (docs/search_eval_progress.md).
  // { context: true } entries only lift matching results higher; they are not required in a label.
  [["obligatory", "wajib", "fard", "farz", "fardh", "compulsory", "required", "mandatory", "obliged", "obligation", "duty"], ["واجب", "وجوب", "يجب", "فرض", "فريضة", "تجب"], { context: true }],
  [["sunnah", "sunnat", "sunna", "recommended", "mustahab", "encouraged"], ["سنة", "مستحب", "يستحب", "يسن", "سنن"], { context: true }],
  [["makruh", "makrooh", "disliked", "reprehensible"], ["مكروه", "كراهة", "يكره"], { context: true }],
  [["missed", "missing", "omitted"], ["فوائت", "فائتة", "فائت", "فات", "ترك"], { context: true }],
  [["time", "times", "timing", "timings", "waqt"], ["وقت", "أوقات", "مواقيت"], { context: true }],
  [["wear", "wears", "wearing", "worn"], ["لبس", "لباس"], { context: true }],
  [["rights", "right"], ["حق", "حقوق"], { context: true }],
  [["property", "wealth", "assets"], ["مال", "أموال", "ملك"], { context: true }],
  [["keep", "keeping", "own a"], ["اقتناء", "اتخاذ"], { context: true }],
  [["bank", "banks", "banking"], ["مصرف", "بنك"], { context: true }],
  [["conditions", "condition", "requirements", "requirement", "prerequisites", "qualifications"], ["شروط", "شرط", "شرائط"], { context: true }],
  [["make up", "making up", "made up", "qada", "qadha", "qaza", "qazaa", "qadaa"], ["قضاء"]],
  [["minimum", "least"], ["أقل", "اقل"], { context: true }],
  [["maximum", "most", "longest"], ["أكثر", "اكثر"], { context: true }],
  [["how long", "duration", "length"], ["مدة"], { context: true }],
  [["fajr", "subh", "dawn"], ["فجر", "صبح"]],
  [["dhuhr", "zuhr", "zohr", "noon"], ["ظهر"]],
  [["asr", "afternoon"], ["عصر"]],
  [["maghrib", "sunset"], ["مغرب", "غروب"]],
  [["isha", "esha"], ["عشاء"]],
  [["sunrise"], ["طلوع", "شروق"]],
  [["graves", "grave", "cemetery", "graveyard", "tomb", "tombs"], ["قبر", "قبور", "مقبرة"]],
  [["miswak", "siwak", "miswaak", "toothbrush", "toothpaste"], ["سواك"]],
  [["intention", "niyyah", "niyya", "niyyat", "niyat", "intend"], ["نية", "ينوي"]],
  [["behind the imam", "behind imam", "follower", "followers", "muqtadi"], ["مأموم", "مقتدي", "خلف"]],
  [["rakats", "rakat", "rakah", "rakahs", "rakaat", "rakaats", "rakaah", "raka'at", "units"], ["ركعة", "ركعات"]],
  [["non muslim", "non muslims", "nonmuslim", "kafir", "kuffar", "disbeliever", "disbelievers", "unbeliever", "unbelievers", "dhimmi"], ["كافر", "كفار", "ذمي", "مشرك"]],
  [["christian", "christians", "jew", "jews", "jewish", "people of the book", "ahl al kitab"], ["كتابي", "كتابية", "نصراني", "نصرانية", "يهودي", "كتاب"]],
  [["mahram", "mehram", "mahrem"], ["محرم"]],
  [["share", "shares", "portion", "portions"], ["فرض", "نصيب", "سهم", "فروض"]],
  [["reciting", "recite", "recites", "recitation", "recited", "reading", "read"], ["قراءة", "يقرأ", "تلاوة"]],
  [["dead", "deceased", "corpse", "body of the dead"], ["ميت", "موتى"]],
  [["dead animal", "carrion", "maytah"], ["ميتة"]],
  [["contract", "contracts", "aqd"], ["عقد"], { context: true }],
  [["price", "prices", "pricing"], ["ثمن", "سعر", "تسعير"]],
  [["drinking", "drink", "drinks", "drank"], ["شرب", "شارب"], { context: true }],
  [["janabah", "janaba", "janabat", "junub", "major impurity"], ["جنابة", "جنب"]],
  [["leading", "lead", "leads", "led", "imamah", "imamat"], ["إمامة", "امامة", "يؤم"]],
  [["horse", "horses"], ["خيل", "فرس"]],
  [["face", "faces"], ["وجه"]],
  [["rain", "raining", "rainy"], ["مطر"]],
  [["nail polish", "nail varnish", "polish"], ["طلاء", "حائل"]],
  [["distance"], ["مسافة"]],
  [["sinful", "sinner", "fasiq", "transgressor", "immoral"], ["فاسق", "فسق"]],
  [["injection", "injections", "vaccine", "drip"], ["حقنة", "إبرة"]],
  [["money", "cash", "currency", "dirhams", "notes"], ["نقود", "دراهم", "دنانير", "قيمة"]],
  [["relatives", "relative", "kin", "kinship", "family members"], ["قريب", "أقارب", "قرابة", "رحم"]],
  [["private parts", "private part", "privates", "genitals", "penis", "private organ"], ["فرج", "ذكر"]],
  [["head"], ["رأس"]],
  [["wet dream", "wet dreams", "nocturnal emission", "ihtilam"], ["احتلام", "احتلم"]],
  [["sand", "dust", "earth", "soil"], ["تراب", "صعيد"]],
  [["cold", "coldness"], ["برد"]],
  [["walking in front", "walk in front", "passing in front", "pass in front", "walks in front"], ["مرور", "مار"]],
  [["benefit", "benefits"], ["منفعة", "نفع"]],
  [["moon", "crescent", "hilal"], ["هلال"]],
  [["saliva", "spit", "phlegm"], ["ريق", "بصاق", "نخامة"]],
  [["year", "hawl", "lunar year"], ["حول"]],
  [["house", "home", "residence", "dwelling"], ["دار", "بيت", "مسكن"]],
  [["widow", "widowed", "widows"], ["وفاة", "متوفى"]],
  [["credit", "deferred", "instalment", "instalments", "installment", "installments"], ["أجل", "نسيئة", "مؤجل", "تقسيط"]],
  [["crab", "crabs"], ["سرطان"]],
  [["other than allah"], ["غير"]],
  [["black"], ["سواد", "أسود"]],
  [["eyebrows", "eyebrow"], ["نمص", "حاجب"]],
  [["daf", "duff", "tambourine"], ["دف"]],
  [["pigeons", "pigeon", "doves"], ["حمام"]],
  [["laughing", "laughter", "laugh", "laughs"], ["ضحك", "قهقهة"]],
  [["camel", "camels"], ["إبل", "جزور", "بعير"]],
  [["fatiha", "fatihah", "faatiha", "fatihaa"], ["فاتحة"]],
  [["talking", "talk", "talks", "speaking", "speech"], ["كلام"]],
  [["sutrah", "sutra", "sutrah"], ["سترة"]],
  [["absentia", "absent", "absentee"], ["غائب"]],
  [["forgetfully", "forgetting", "forgot", "forget", "forgets", "forgotten", "forgetful"], ["نسيان", "ناسي", "ناسيا", "سهو"]],
  [["intercourse", "sex", "sexual intercourse", "jima"], ["جماع", "وطء"]],
  [["pregnant", "pregnancy"], ["حامل", "حبلى"]],
  [["swallowing", "swallow", "swallows", "swallowed"], ["بلع", "ابتلاع"]],
  [["jewellery", "jewelry", "ornaments"], ["حلي"]],
  [["receive", "receives", "recipients", "recipient", "eligible", "deserving"], ["مصارف", "مستحق", "أصناف"]],
  [["behalf", "on behalf", "badal", "proxy hajj"], ["نيابة", "نائب", "غير"]],
  [["higher", "increase", "extra"], ["زيادة"]],
  [["donkey", "donkeys", "ass"], ["حمار", "حمر"]],
  [["locust", "locusts", "grasshopper"], ["جراد"]],
  [["insects", "insect", "bugs", "vermin"], ["حشرات", "حشرة", "هوام"]],
  [["extensions", "extension", "wig", "wigs"], ["وصل"]],
  [["vessel", "utensil", "utensils", "container", "pot", "bowl"], ["إناء", "آنية"]],
  [["skins", "skin", "hide", "hides", "leather"], ["جلد", "جلود"]],
  [["tanning", "tanned", "tan"], ["دباغ", "دبغ", "دباغة"]],
  [["stones", "stone", "pebbles", "tissue"], ["حجر", "أحجار", "استجمار"]],
  [["first"], ["أول"], { context: true }],
  [["ameen", "amin", "aameen"], ["تأمين", "آمين"]],
  [["aloud", "loud", "loudly", "audibly"], ["جهر"], { context: true }],
  [["shawwal"], ["شوال"]],
  [["safa", "marwa", "marwah"], ["صفا", "مروة", "سعي"]],
  [["penalty", "damm", "dam"], ["دم", "جزاء", "فدية"]],
  [["sisters", "sister"], ["أخت", "أختين", "أخوات"]],
  [["brothers", "brother", "siblings"], ["إخوة", "أخ", "إخوان"]],
  [["coitus interruptus", "azl", "withdrawal", "contraception", "birth control"], ["عزل"]],
  [["anger", "angry"], ["غضب", "غضبان"]],
  [["daughters", "daughter"], ["بنت", "بنات"]],
  [["third", "one third"], ["ثلث"]],
  [["killer", "murderer", "kill", "killing", "killed", "murder"], ["قاتل", "قتل"]],
  [["awl"], ["عول"]],
  [["own", "owning", "owns", "possess", "possession", "ownership"], ["ملك", "يملك", "قبض"]],
  [["cancel", "cancelling", "cancellation", "rescind", "return"], ["فسخ", "خيار", "إقالة", "رد"]],
  [["option", "options", "khiyar"], ["خيار"]],
  [["profit", "profits"], ["ربح"]],
  [["lost property", "found property", "lost and found", "luqatah", "luqata"], ["لقطة"]],
  [["bismillah", "tasmiyah", "tasmiya", "basmala"], ["تسمية", "بسملة"]],
  [["machine", "mechanical", "machines"], ["آلة"]],
  [["trained"], ["معلم", "معلمة"]],
  [["vinegar"], ["خل"]],
  [["trousers", "pants", "garment", "izar", "below the ankles", "below ankles", "ankles", "isbal"], ["إزار", "إسبال", "سراويل", "كعبين"]],
  [["value", "worth"], ["قيمة"], { context: true }],
  [["qisas", "retaliation", "qisaas"], ["قصاص", "قود"]],
  [["peace treaty", "treaty", "truce", "peace"], ["هدنة", "صلح"]],
  [["prisoners", "prisoner", "captives", "captive", "prisoners of war"], ["أسرى", "أسير"]],
  [["washing", "wash", "washed", "washes"], ["غسل"]],
  [["toilet", "bathroom", "relieving", "relieve", "lavatory"], ["حاجة", "خلاء", "بول", "غائط"]],
  [["tashahhud", "tashahud", "attahiyat"], ["تشهد"]],
  [["tarawih", "taraweeh", "tarawee"], ["تراويح"]],
  [["qunut", "qunoot"], ["قنوت"]],
  [["shroud", "kafan", "shrouding"], ["كفن", "تكفين"]],
  [["building", "build", "structures", "structure"], ["بناء"]],
  [["elderly", "old man", "old woman", "aged"], ["شيخ", "كبير", "هرم"]],
  [["suhoor", "suhur", "sehri", "sahur", "sehri"], ["سحور"]],
  [["amount", "quantity", "how much"], ["مقدار", "قدر"], { context: true }],
  [["standing", "wuquf"], ["وقوف"], { context: true }],
  [["age", "how old", "ages"], ["سن"]],
  [["walimah", "walima", "valima"], ["وليمة"]],
  [["compatibility", "kafaah", "kafa'ah", "kufu"], ["كفاءة"]],
  [["zihar", "dhihar"], ["ظهار"]],
  [["ila", "eela"], ["إيلاء", "ايلاء"]],
  [["written", "writing", "text message", "sms", "whatsapp", "letter"], ["كتابة", "كتب"]],
  [["grandfather", "grandfathers"], ["جد"]],
  [["mudarabah", "mudaraba", "qirad", "profit sharing"], ["مضاربة", "قراض"]],
  [["hoarding", "hoard", "ihtikar"], ["احتكار"]],
  [["price fixing", "fixing prices", "fix prices", "fixing"], ["تسعير"]],
  [["seafood", "fish", "prawns", "prawn", "shrimp", "sea animals"], ["سمك", "بحر"]],
  [["shaving", "shave", "shaved"], ["حلق"]],
  [["plucking", "pluck", "plucked", "threading"], ["نمص", "نتف"]],
  [["listening", "listen", "listens", "hearing"], ["سماع", "استماع"]],
  [["prizes", "prize", "reward", "rewards", "stake"], ["سبق", "جائزة", "عوض"]],
  [["diyah", "diya", "diyat", "blood money", "compensation"], ["دية"]],
  [["defendant", "accused"], ["مدعى"]],
  [["plaintiff", "claimant"], ["مدعي"]],
  [["jizya", "jizyah"], ["جزية"]],
  [["sequence", "order", "tartib", "tarteeb"], ["ترتيب"]],
  [["continuity", "muwalat", "muwalah"], ["موالاة"]],
  [["raising", "raise", "raised", "rafa", "raf"], ["رفع"]],
  [["hands", "hand"], ["يد", "يدين"]],
  [["placing", "place", "placed", "folding"], ["وضع"]],
  [["kissing", "kiss", "kisses"], ["قبلة", "تقبيل"]],
  [["sighting", "sight", "sighted", "seeing"], ["رؤية"]],
  [["foster", "milk relationship", "milk sibling"], ["رضاع", "رضاعة"]],
  [["mutah", "muta", "mut'ah", "temporary marriage"], ["متعة"]],
  [["rahn"], ["رهن"]],
  [["salam contract", "salam sale", "bay salam", "bai salam", "salaf", "forward sale", "advance payment sale"], ["سلم"]],
  [["niqab", "veil", "burqa"], ["نقاب", "وجه"]],
  [["qadhf", "slander", "false accusation", "accusing"], ["قذف"]],
  [["self defence", "self defense", "defending", "aggressor"], ["صائل", "دفع"]],
  [["shaking hands", "shake hands", "handshake", "shaking hand", "shake hand"], ["مصافحة"]],
  [["opposite gender", "non mahram", "nonmahram", "stranger", "foreign woman"], ["أجنبية", "أجنبي"]],
  [["looking", "look", "looks", "gaze", "glance"], ["نظر"]],
  [["istinja", "istinjaa", "cleaning after toilet"], ["استنجاء", "استجمار"]],
  [["facing", "face the"], ["استقبال"]],
  [["tahiyyatul masjid", "tahiyyat", "tahiyyatul", "tahiyatul", "greeting the mosque"], ["تحية"]],
  [["prohibitions", "prohibited acts", "restrictions"], ["محظورات", "محظور"]],
  [["justice", "fairness", "equality"], ["عدل", "قسم"]],
  [["exchanging", "exchange", "exchanged", "currency exchange"], ["صرف", "مبادلة"]],
  [["fulfilling", "fulfil", "fulfill", "fulfilled"], ["وفاء"], { context: true }],
  [["covering", "cover", "covered", "conceal"], ["ستر", "تغطية"], { context: true }],
  [["amputation", "cutting the hand", "cutting hand", "cut the hand"], ["قطع"]],
  [["obey", "obeying", "obedience", "disobey", "disobeying", "honouring"], ["طاعة", "بر", "عقوق"]],
  [["sitting", "seated", "chair", "sit"], ["قاعد", "جلوس", "قعود"]],
  [["sick", "ill", "illness", "sickness", "patient", "disease"], ["مريض", "مرض"]],
  [["ruku", "bowing"], ["ركوع"]],
  [["take back", "taking back", "taken back", "took back", "revoke", "revocation", "rajah", "raj'ah"], ["رجوع", "رجعة"]],
  [["used water"], ["مستعمل"]],
  [["six"], ["ست", "ستة"], { context: true }],
  [["two"], ["اثنين", "اثنتين"], { context: true }],
  [["moon sighting"], ["هلال", "رؤية"]],
  [["udhiyah", "udhiya", "qurbani", "qurbaani", "kurbani", "qurbaan"], ["أضحية", "اضحية", "ضحية"]],
  [["animal", "animals", "creature", "creatures"], ["حيوان", "بهيمة", "دابة"], { context: true }],
  [["behind"], ["خلف", "مأموم"]],
  [["found", "finding", "finder"], ["لقطة", "ملتقط"], { context: true }],
  [["licked", "licking", "licks"], ["ولوغ", "ولغ"]],
  [["sold", "sells"], ["بيع"], { context: true }],
  [["broken", "breaking an oath", "broke an oath", "break an oath", "broken oath"], ["حنث", "يمين"], { context: true }],
  [["skip", "skipping", "not fast"], ["فطر", "إفطار"], { context: true }],
  [["greet", "greets", "greeted"], ["سلام"]],
  [["enter", "entering", "enters", "entry"], ["دخول", "يدخل"], { context: true }],
  [["night", "nights", "at night"], ["ليل", "ليلة", "تبييت"], { context: true }],
  [["together", "simultaneously"], ["جمع"], { context: true }],
  [["divide", "dividing", "division", "turns"], ["قسم"]],
  [["maintain", "maintaining", "support", "provide for"], ["نفقة"]],
  [["exclude", "excludes", "excluded", "exclusion", "block", "blocks"], ["حجب", "يحجب"]],
  [["ruler", "ruler's", "government", "sultan", "authority", "imam of the muslims"], ["سلطان", "حاكم", "إمام"]],
  [["pure", "clean", "purity", "tahir"], ["طاهر", "طهارة"], { context: true }],
  [["necessity", "necessary", "emergency", "compelled", "duress"], ["ضرورة", "مضطر", "اضطرار"]],
  [["ayn", "fard ayn", "individual obligation"], ["عين"]],
  [["kifayah", "kifaya", "fard kifayah", "communal obligation"], ["كفاية"]],
  [["enemies", "enemy", "war", "warfare"], ["عدو", "حرب"], { context: true }],
  [["feet", "foot"], ["رجل", "رجلين", "قدم"]],
  [["teeth", "brush teeth", "brushing teeth", "brush"], ["سواك", "أسنان"]],
  [["yadain", "yadayn", "rafa yadain", "raf al yadayn", "rafa al yadain"], ["يدين", "رفع"]],
  [["labarang", "eid ul fitr", "eid ul adha", "eid al fitr", "eid al adha", "eidain"], ["عيد", "عيدين"]],
  [["boeka", "iftar", "iftaar", "breaking fast"], ["إفطار", "فطر"]],
  [["mosque greeting"], ["تحية"]],
  [["nail", "nails", "fingernails"], ["ظفر", "أظفار"]],
  // Other
  [["oath", "oaths", "swear", "swearing", "swore", "sworn"], ["يمين", "أيمان", "حلف"]],
  [["vow", "vows", "nadhr", "nazr", "nazar"], ["نذر"]],
  [["clothing", "dress", "silk"], ["لباس", "حرير"], { context: true }],
  [["awrah", "aurah", "satr"], ["عورة"]],
];

const STOP = new Set(`a an the of in on to for and or is are was be does do did can could should would will what when which who whom whose how why if
with without about according each every all four sunni madhhab madhhabs madhab madhabs mazhab school schools islam islamic muslim muslims rule rules ruling rulings hukm
my one ones one's your his her their its it i you we they me us them by from at after before during while than then so as not no yes
hanafi hanafis maliki malikis shafii shafi'i shafi shafiis hanbali hanbalis view views opinion opinions position say says said regarding concerning
valid validity allowed permitted way ways case cases question questions
must need needs difference differences between compare comparison versus vs explain tell please detail detailed someone person persons people thing things something
make makes take takes taking use using used do done get gets give gives given giving pay paid perform performed performing there that this these those much many long
end al ul up back over due because instead too enough yourself myself himself herself he she him important full pass passes live else yet into apply applies classical
accepted treated cannot have has had day days where also any some just only still really actually regarding concerning mean meaning called sharia shariah shariat fiqh
law scholars scholar allah god dont don't i'm im we're does doesn't isn't am being been begin begins create creates gets brings bring exceed exceeds count counts
keep kept done everything anything nothing same certain particular whether\nturned turn turns weather method methods relationship more outside saying say sheets made making old rite rites taken caught public appointing following follow cleaning`.split(/\s+/));

const PHRASES = new Map();
const WORDS = new Map();
const CONTEXT = new Set(); // Arabic arrays that are context (boost-only) concepts
for (const [keys, arabic, flags] of G) {
  if (flags && flags.context) CONTEXT.add(arabic);
  for (const k of keys) {
    const key = k.replace(/-/g, " ");
    (key.includes(" ") ? PHRASES : WORDS).set(key, arabic);
  }
}
const WORD_KEYS = [...WORDS.keys()].filter((k) => k.length >= 4);

const clean = (w) => w.toLowerCase().replace(/[’'`]/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, "");

// Common English endings: "touches"→"touch", "slaughtered"→"slaughter", "marries"→"marry".
function inflected(t) {
  const out = [t.replace(/'s$/, ""), t.replace(/s$/, "")];
  if (t.endsWith("ies")) out.push(t.slice(0, -3) + "y");
  if (t.endsWith("es")) out.push(t.slice(0, -2));
  for (const end of ["ing", "ed"]) if (t.endsWith(end) && t.length > end.length + 2) {
    const b = t.slice(0, -end.length);
    out.push(b, b + "e");
    if (b.length > 2 && b.at(-1) === b.at(-2)) out.push(b.slice(0, -1)); // "stopped"→"stop"
  }
  if (t.endsWith("ly")) out.push(t.slice(0, -2));
  return out.find((w) => WORDS.has(w)) || null;
}

// One-letter slips (missing, extra, wrong or swapped letter) for words of 5+ letters.
function oneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1 || a === b) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true;                         // substitution
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2); // swap
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
function corrected(t) {
  if (t.length < 4) return null;
  if (t.length === 4) return WORD_KEYS.find((k) => k.length === 5 && k[0] === t[0] && oneEdit(t, k)) || null; // "zakt"→"zakat"
  return WORD_KEYS.find((k) => k[0] === t[0] && oneEdit(t, k)) || null;
}

// Returns { groups, context, recognised, unrecognised, corrected, englishWords }.
// context[i] is true for boost-only concepts (prayer, woman, halal, obligatory …).
export function englishToArabic(query) {
  const tokens = query.split(/[\s\-–—/]+/).map(clean).filter(Boolean);
  const groups = [], context = [], recognised = [], unrecognised = [], fixes = [], englishWords = [];
  const push = (arabic, typed) => {
    if (groups.includes(arabic)) { recognised.push(typed); return; } // same concept typed twice
    groups.push(arabic); context.push(CONTEXT.has(arabic)); recognised.push(typed);
  };
  for (let i = 0; i < tokens.length; ) {
    let matched = false;
    for (const n of [4, 3, 2]) {
      const phrase = tokens.slice(i, i + n).join(" ");
      if (tokens.length - i >= n && PHRASES.has(phrase)) {
        push(PHRASES.get(phrase), phrase); i += n; matched = true; break;
      }
    }
    if (matched) continue;
    const t = tokens[i++];
    if (STOP.has(t) || STOP.has(t.replace(/'s$/, ""))) continue;
    englishWords.push(t);
    const base = WORDS.has(t) ? t : inflected(t);
    if (base) { push(WORDS.get(base), t); continue; }
    const fix = corrected(t);
    if (fix) { push(WORDS.get(fix), t); fixes.push({ typed: t, read_as: fix }); continue; }
    unrecognised.push(t);
  }
  return { groups, context, recognised, unrecognised, corrected: fixes, englishWords };
}

export const hasLatin = (s) => /[A-Za-z]/.test(s);
export const hasArabic = (s) => /[؀-ۿ]/.test(s);
