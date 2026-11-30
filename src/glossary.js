// English → Arabic fiqh search glossary (v0.2.3).
// Deterministic and transparent: each English concept maps to Arabic words used in
// the encyclopaedias' question labels. A label matches a concept if ANY of its Arabic
// alternatives matches as a whole word (prefixes/endings allowed by engine.wordMatches).
// Scholarly corrections to this list are welcome: support@fiqhreference.org

const G = [
  // Purification
  [["wudu", "wudhu", "wuzu", "wudoo", "ablution", "ablutions"], ["وضوء", "توضأ", "الطهارة"]],
  [["ghusl", "ritual bath", "bath", "bathing"], ["غسل", "اغتسال"]],
  [["tayammum", "dry ablution"], ["تيمم"]],
  [["purification", "taharah", "tahaarah", "purity"], ["طهارة", "تطهير"]],
  [["impurity", "najasah", "najis", "filth"], ["نجاسة", "نجس"]],
  [["water"], ["ماء", "مياه"]],
  [["socks", "khuff", "khuffain", "leather socks", "wiping over socks"], ["خف", "خفين", "جورب"]],
  [["wipe", "wiping", "masah", "masah"], ["مسح"]],
  [["menstruation", "menses", "period", "haid", "hayd", "haiz"], ["حيض", "حائض"]],
  [["postnatal", "nifas", "postpartum"], ["نفاس", "نفساء"]],
  [["istihada", "istihadah", "irregular bleeding"], ["استحاضة", "مستحاضة"]],
  [["blood", "bleeding"], ["دم"]],
  [["vomit", "vomiting"], ["قيء"]],
  [["sleep", "sleeping"], ["نوم"]],
  [["urine"], ["بول"]],
  [["wind", "flatulence"], ["ريح"]],
  // Nullifiers and states
  [["break", "breaks", "breaking", "invalidate", "invalidates", "invalidating", "nullify", "nullifies", "nullifier", "nullifiers", "void", "spoil", "spoils"],
   ["ينقض", "ينتقض", "تنتقض", "انتقض", "نقض", "نواقض", "انتقاض", "يبطل", "تبطل", "بطلان", "يفسد", "تفسد", "مفسدات", "مبطلات"]],
  [["touch", "touches", "touching", "contact"], ["مس", "لمس", "ملامسة", "يمس", "مسها", "لمسها"]],
  [["woman", "women", "wife", "wives", "female"], ["امرأة", "نساء", "زوجة", "أنثى"]],
  [["man", "men", "husband", "male"], ["رجل", "رجال", "زوج", "ذكر"]],
  [["desire", "lust", "pleasure"], ["شهوة", "لذة"]],
  [["barrier", "cloth"], ["حائل"]],
  [["hair"], ["شعر"]],
  [["nail", "nails"], ["ظفر", "أظفار"]],
  [["child", "children", "minor"], ["صغير", "صغيرة", "صبي"]],
  [["quran", "koran", "mushaf"], ["مصحف", "قرآن"]],
  // Prayer
  [["prayer", "prayers", "salah", "salaah", "salat", "namaz", "namaaz"], ["صلاة", "صلوات", "صلات"]],
  [["combine", "combining", "joining", "jam"], ["جمع"]],
  [["travel", "travelling", "traveling", "traveller", "traveler", "journey", "safar", "musafir"], ["سفر", "مسافر"]],
  [["shorten", "shortening", "qasr", "short"], ["قصر"]],
  [["friday", "jumuah", "jumua", "jummah", "jumu'ah"], ["جمعة"]],
  [["eid"], ["عيد", "عيدين"]],
  [["funeral", "janazah", "janaza"], ["جنازة", "جنائز", "ميت"]],
  [["witr"], ["وتر"]],
  [["qiblah", "qibla"], ["قبلة"]],
  [["imam"], ["إمام", "امام"]],
  [["congregation", "jamaah", "jamaat", "congregational"], ["جماعة"]],
  [["mosque", "masjid"], ["مسجد"]],
  [["prostration", "sajdah", "sujud"], ["سجود", "سجدة"]],
  [["forgetfulness", "sahw"], ["سهو"]],
  // Fasting
  [["fast", "fasting", "sawm", "siyam", "roza", "fasts"], ["صوم", "صيام", "صائم"]],
  [["ramadan", "ramadhan", "ramzan"], ["رمضان"]],
  [["itikaf", "i'tikaf", "seclusion"], ["اعتكاف"]],
  [["fidyah", "fidya"], ["فدية"]],
  [["kaffarah", "kaffara", "expiation"], ["كفارة"]],
  // Zakat
  [["zakat", "zakah", "zakaat", "zakaah", "zakaat"], ["زكاة", "زكات"]],
  [["business", "trade", "trading", "merchandise", "stock", "inventory", "goods"], ["تجارة", "عروض"]],
  [["gold"], ["ذهب"]],
  [["silver"], ["فضة"]],
  [["nisab", "nisaab"], ["نصاب"]],
  [["livestock", "cattle", "camels", "sheep", "goats"], ["ماشية", "إبل", "بقر", "غنم", "أنعام"]],
  [["crops", "harvest", "produce"], ["زروع", "ثمار"]],
  [["fitr", "fitrah", "sadaqatul fitr"], ["فطر"]],
  // Hajj
  [["hajj", "haj", "pilgrimage"], ["حج"]],
  [["umrah", "umra"], ["عمرة"]],
  [["ihram"], ["إحرام", "احرام", "محرم"]],
  [["tawaf", "circumambulation"], ["طواف"]],
  [["sai", "sa'i", "sa'ee"], ["سعي"]],
  [["arafah", "arafat"], ["عرفة", "عرفات"]],
  [["sacrifice", "qurbani", "udhiyah", "udhiya"], ["أضحية", "اضحية", "هدي"]],
  // Family
  [["marriage", "nikah", "marry", "married", "wedding"], ["نكاح", "زواج", "تزويج"]],
  [["divorce", "talaq", "talaaq"], ["طلاق"]],
  [["triple", "three"], ["ثلاث"]],
  [["khula", "khul"], ["خلع"]],
  [["iddah", "iddat", "waiting period"], ["عدة"]],
  [["mahr", "dowry"], ["مهر", "صداق"]],
  [["guardian", "wali"], ["ولي", "ولاية"]],
  [["breastfeeding", "suckling", "rada"], ["رضاع", "رضاعة"]],
  [["custody", "hadanah"], ["حضانة"]],
  [["maintenance", "nafaqah", "nafaqa"], ["نفقة"]],
  // Inheritance
  [["inheritance", "inherit", "estate", "heir", "heirs", "mirath"], ["ميراث", "إرث", "ارث", "ورثة", "تركة", "وارث"]],
  [["bequest", "will", "wasiyyah"], ["وصية"]],
  [["waqf", "endowment"], ["وقف"]],
  // Transactions
  [["sale", "sell", "selling", "buy", "buying", "purchase"], ["بيع", "شراء"]],
  [["interest", "usury", "riba"], ["ربا"]],
  [["loan", "lending", "borrow"], ["قرض"]],
  [["debt", "debts"], ["دين", "ديون"]],
  [["partnership", "shirkah"], ["شركة"]],
  [["rent", "rental", "lease", "hire", "ijarah"], ["إجارة", "اجارة"]],
  [["pledge", "collateral", "mortgage"], ["رهن"]],
  [["gift", "hibah"], ["هبة"]],
  // Food
  [["food", "eat", "eating"], ["طعام", "أكل", "اكل"]],
  [["meat"], ["لحم"]],
  [["slaughter", "zabiha", "zabihah", "dhabiha"], ["ذبح", "ذبيحة", "ذكاة", "تذكية"]],
  [["halal", "permissible", "lawful"], ["حلال", "يحل", "مباح"]],
  [["haram", "forbidden", "prohibited", "unlawful"], ["حرام", "يحرم", "تحريم"]],
  [["alcohol", "wine", "intoxicant", "intoxicants"], ["خمر", "مسكر"]],
  [["hunting", "hunt"], ["صيد"]],
  [["dog", "dogs"], ["كلب"]],
  [["pig", "pork", "swine"], ["خنزير"]],
  // Everyday conduct, recreation and social questions (v0.2.5)
  [["chess"], ["شطرنج"]],
  [["backgammon", "nard", "dice"], ["نرد", "نردشير"]],
  [["play", "plays", "playing", "game", "games", "gaming", "sport", "sports", "recreation", "entertainment"], ["لعب", "لهو", "ملاهي"]],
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
  [["punishment", "punishments", "hadd", "hudud"], ["حد", "حدود", "تعزير"]],
  [["testimony", "witness", "witnesses"], ["شهادة", "شاهد"]],
  [["judge", "court", "judgement", "qadi"], ["قضاء", "قاضي"]],
  [["agency", "agent", "proxy", "wakalah"], ["وكالة", "وكيل"]],
  [["guarantee", "surety", "kafalah"], ["كفالة", "ضمان"]],
  [["visiting", "visit", "sick"], ["عيادة", "مريض"]],
  [["neighbour", "neighbor", "neighbours"], ["جار"]],
  [["parents", "mother", "father"], ["والدين", "أم", "أب"]],
  // Other
  [["oath", "oaths", "vow"], ["يمين", "أيمان", "نذر"]],
  [["clothing", "dress", "silk"], ["لباس", "حرير"]],
  [["awrah", "aurah", "satr"], ["عورة"]],
];

const STOP = new Set(`a an the of in on to for and or is are was be does do did can could should would will what when which who whom whose how why if
with without about according each every all four sunni madhhab madhhabs madhab madhabs mazhab school schools islam islamic muslim muslims rule rules ruling rulings hukm
my one ones one's your his her their its it i you we they me us them by from at after before during while than then so as not no yes
hanafi hanafis maliki malikis shafii shafi'i shafi shafiis hanbali hanbalis view views opinion opinions position say says said regarding concerning
valid validity allowed permitted way ways case cases question questions`.split(/\s+/));

const PHRASES = new Map();
const WORDS = new Map();
for (const [keys, arabic] of G) {
  for (const k of keys) (k.includes(" ") ? PHRASES : WORDS).set(k, arabic);
}

const clean = (w) => w.toLowerCase().replace(/[’'`]/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, "");

// Returns { groups: [[arabic alternatives]…], recognised: [english], unrecognised: [english], englishWords: [...] }
export function englishToArabic(query) {
  const tokens = query.split(/\s+/).map(clean).filter(Boolean);
  const groups = [], recognised = [], unrecognised = [], englishWords = [];
  for (let i = 0; i < tokens.length; ) {
    let matched = false;
    for (const n of [3, 2]) {
      const phrase = tokens.slice(i, i + n).join(" ");
      if (tokens.length - i >= n && PHRASES.has(phrase)) {
        groups.push(PHRASES.get(phrase)); recognised.push(phrase); i += n; matched = true; break;
      }
    }
    if (matched) continue;
    const t = tokens[i++];
    if (STOP.has(t) || STOP.has(t.replace(/'s$/, ""))) continue;
    englishWords.push(t);
    const base = WORDS.has(t) ? t : WORDS.has(t.replace(/'s$/, "")) ? t.replace(/'s$/, "")
      : t.endsWith("s") && WORDS.has(t.slice(0, -1)) ? t.slice(0, -1) : null;
    if (base) { groups.push(WORDS.get(base)); recognised.push(t); } else unrecognised.push(t);
  }
  return { groups, recognised, unrecognised, englishWords };
}

export const hasLatin = (s) => /[A-Za-z]/.test(s);
export const hasArabic = (s) => /[؀-ۿ]/.test(s);
