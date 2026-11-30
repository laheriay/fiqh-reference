#!/usr/bin/env python3
"""Generate the search evaluation query set from scripts/query_issues.py.

Writes test/queries/english_queries.jsonl, urdu_queries.jsonl, arabic_queries.jsonl.
Deterministic: running it twice gives the same files.
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
from query_issues import ISSUES, VARIANTS, SCHOOLS

OUT = os.path.join(os.path.dirname(__file__), "..", "test", "queries")

# Urdu phrasings for common issues (keyed by the English question).
URDU = {
    "Does touching my wife break wudu?": "بیوی کو چھونے سے وضو",
    "Does bleeding break wudu?": "خون نکلنے سے وضو",
    "Does vomiting break wudu?": "قے سے وضو",
    "Does sleeping break wudu?": "سونے سے وضو",
    "Can I wipe over my socks in wudu?": "موزوں پر مسح",
    "What makes ghusl obligatory?": "غسل کب فرض ہوتا ہے",
    "Can I touch the Quran without wudu?": "بغیر وضو قرآن چھونا",
    "When is tayammum allowed?": "تیمم کب جائز ہے",
    "Does a menstruating woman make up missed prayers?": "حیض والی عورت نماز قضا",
    "Can a menstruating woman enter the mosque?": "حائضہ عورت مسجد",
    "Is a dog impure?": "کتا ناپاک",
    "Is alcohol impure?": "شراب نجس",
    "Can you combine prayers when travelling?": "سفر میں دو نمازیں جمع کرنا",
    "What is the distance for shortening prayer?": "قصر نماز کی مسافت",
    "How do I make up missed prayers?": "قضا نمازیں",
    "When is sajdah sahw required?": "سجدہ سہو",
    "Should the follower recite Fatiha behind the imam?": "امام کے پیچھے فاتحہ",
    "Should hands be raised before and after ruku?": "رفع یدین",
    "Should ameen be said aloud?": "آمین بالجہر",
    "Can a woman lead the prayer?": "عورت کی امامت",
    "What are the conditions of Jumuah prayer?": "جمعہ کی شرائط",
    "Is Jumuah obligatory on women?": "عورتوں پر جمعہ",
    "Is witr wajib?": "وتر واجب",
    "How many rakats is tarawih?": "تراویح کی رکعات",
    "Is praying in congregation obligatory?": "جماعت سے نماز",
    "Does talking break the prayer?": "نماز میں بات کرنا",
    "How does a sick person pray?": "مریض کی نماز",
    "How do you pray janazah?": "نماز جنازہ",
    "How is the deceased washed?": "میت کو غسل",
    "Can women visit graves?": "عورتوں کا قبرستان جانا",
    "What breaks the fast?": "روزہ توڑنے والی چیزیں",
    "What if I eat forgetfully while fasting?": "روزے میں بھول کر کھانا",
    "Does an injection break the fast?": "روزے میں انجکشن",
    "Can I kiss my wife while fasting?": "روزے میں بیوی کو بوسہ",
    "What is the kaffarah for intercourse in Ramadan?": "رمضان میں جماع کا کفارہ",
    "Can a traveller skip fasting?": "مسافر کا روزہ",
    "Does a pregnant woman have to fast?": "حاملہ عورت کا روزہ",
    "How do I make up missed fasts?": "روزوں کی قضا",
    "What are the conditions of itikaf?": "اعتکاف کی شرائط",
    "What is the nisab of gold for zakat?": "سونے کا نصاب",
    "What is the nisab of silver?": "چاندی کا نصاب",
    "Is zakat due on women's jewellery?": "زیور پر زکوٰۃ",
    "How is zakat paid on business stock?": "تجارتی مال پر زکوٰۃ",
    "Is zakat due on money owed to me?": "قرض پر زکوٰۃ",
    "Who can receive zakat?": "زکوٰۃ کے مستحق",
    "Can I give zakat to my relatives?": "رشتہ داروں کو زکوٰۃ",
    "How much is zakat al-fitr?": "صدقہ فطر کی مقدار",
    "Who is obliged to perform hajj?": "حج کی شرائط",
    "What is forbidden in ihram?": "احرام کی پابندیاں",
    "Can a woman perform hajj without a mahram?": "عورت بغیر محرم حج",
    "Is umrah obligatory?": "عمرہ واجب",
    "Is qurbani wajib?": "قربانی واجب",
    "Is a wali required for marriage?": "نکاح میں ولی",
    "Are witnesses required for nikah?": "نکاح کے گواہ",
    "What is the minimum mahr?": "کم سے کم مہر",
    "Can a Muslim man marry a Christian woman?": "عیسائی عورت سے نکاح",
    "Do three divorces in one sitting count as three?": "تین طلاق ایک مجلس",
    "Does divorce given in anger count?": "غصے میں طلاق",
    "What is the ruling of khula?": "خلع",
    "How long is the iddah of a divorced woman?": "طلاق کی عدت",
    "How long is the iddah of a widow?": "بیوہ کی عدت",
    "Who gets custody of the children after divorce?": "بچوں کی پرورش",
    "What is the share of daughters in inheritance?": "بیٹی کا میراث میں حصہ",
    "What is the wife's share of inheritance?": "بیوی کا میراث میں حصہ",
    "What is riba?": "سود",
    "Is bank interest riba?": "بینک کا سود",
    "Can you sell something you do not own yet?": "جو چیز ملکیت میں نہ ہو اس کی بیع",
    "How must an animal be slaughtered?": "جانور ذبح کرنا",
    "Can I eat meat slaughtered by Christians?": "اہل کتاب کا ذبیحہ",
    "Is all seafood halal?": "سمندری جانور حلال",
    "Is drinking alcohol haram?": "شراب پینا",
    "What is the kaffarah for breaking an oath?": "قسم توڑنے کا کفارہ",
    "Can men wear silk?": "مردوں کے لیے ریشم",
    "Can men wear gold?": "مردوں کے لیے سونا",
    "Is shaving the beard haram?": "داڑھی منڈوانا",
    "Are tattoos haram?": "ٹیٹو گودنا",
    "Is taking pictures haram?": "تصویر کھینچنا",
    "Is it permissible to play chess?": "شطرنج کھیلنا",
    "Is listening to music haram?": "موسیقی سننا",
    "Is gambling haram?": "جوا",
    "What is the punishment for theft?": "چوری کی سزا",
    "Can I greet a non-Muslim with salam?": "غیر مسلم کو سلام",
    "Must I obey my parents?": "والدین کی اطاعت",
    "Is smoking haram?": "سگریٹ پینا",
}
URDU_TEMPLATES = ["{u}", "{u} کا حکم", "کیا {u} جائز ہے", "{u} حنفی مسلک"]

AR_SCHOOL = ["الحنفي", "المالكي", "الشافعي", "الحنبلي"]


def concepts(spec):
    return [g.split("|") for g in spec.split(" + ")]


def typo(word):
    # Deterministic single-letter slip: drop the second-last letter.
    return word[:-2] + word[-1] if len(word) >= 5 else word


def misspell(phrase):
    words = phrase.split()
    i = max(range(len(words)), key=lambda k: len(words[k]))
    if len(words[i]) < 5:
        return None
    words[i] = typo(words[i])
    return " ".join(words)


def english_rows():
    rows, n = [], 0
    def add(q, issue, style, note=""):
        nonlocal n
        n += 1
        topic, _, _, _, spec, flags = issue
        rows.append({"id": f"en{n:04d}", "query": q, "topic": topic, "style": style,
                     "expected_arabic_concepts": concepts(spec),
                     "contemporary": "c" in flags, "notes": note})
    for idx, issue in enumerate(ISSUES):
        topic, kws, question, act, spec, flags = issue
        kw = kws[0]
        s1, s2 = SCHOOLS[idx % 4], SCHOOLS[(idx + 1) % 4]
        for k in kws:
            add(k, issue, "keywords")
        add(question, issue, "question")
        add(re.sub(r"[?]", "", question).lower(), issue, "question_lowercase")
        if act:
            add(f"is it halal to {act}", issue, "halal")
            add(f"Is it permissible to {act}?", issue, "permissible")
        add(f"What do the four madhhabs say about {kw}?", issue, "four_madhhabs")
        add(f"{s1} view on {kw}", issue, "school")
        add(f"According to the {s1.capitalize()} madhhab, {question[0].lower() + question[1:]}", issue, "school_question")
        add(f"difference between {s1} and {s2} on {kw}", issue, "compare")
        add(f"{kw} in islam", issue, "in_islam")
        add(f"ruling on {kw}", issue, "ruling")
        used = 0
        for w in kw.split():
            for v in VARIANTS.get(w, [])[:2]:
                add(re.sub(rf"\b{w}\b", v, kw), issue, "spelling_variant",
                    "Cape Muslim term" if v in ("labarang", "boeka") else "")
                used += 1
            if used: break
        m = misspell(kw)
        if m and m != kw:
            add(m, issue, "misspelling")
    return rows


def arabic_rows():
    rows, n = [], 0
    for idx, issue in enumerate(ISSUES):
        topic, _, _, _, spec, flags = issue
        kw = " ".join(g[0] for g in concepts(spec))
        for style, q in [("keywords", kw), ("hukm", f"ما حكم {kw}"),
                         ("school", f"{kw} في المذهب {AR_SCHOOL[idx % 4]}")]:
            n += 1
            rows.append({"id": f"ar{n:04d}", "query": q, "topic": topic, "style": style,
                         "expected_arabic_concepts": concepts(spec), "contemporary": "c" in flags, "notes": ""})
    return rows


def urdu_rows():
    rows, n = [], 0
    by_q = {i[2]: i for i in ISSUES}
    for q, u in URDU.items():
        issue = by_q[q]
        for t in URDU_TEMPLATES:
            n += 1
            rows.append({"id": f"ur{n:04d}", "query": t.format(u=u), "topic": issue[0], "style": t.replace("{u}", "X"),
                         "expected_arabic_concepts": concepts(issue[4]), "contemporary": "c" in issue[5],
                         "notes": "Urdu phrasing pending native-speaker review"})
    return rows


def main():
    os.makedirs(OUT, exist_ok=True)
    missing = [q for q in URDU if q not in {i[2] for i in ISSUES}]
    if missing:
        sys.exit(f"Urdu keys not in ISSUES: {missing}")
    for name, rows in [("english", english_rows()), ("arabic", arabic_rows()), ("urdu", urdu_rows())]:
        with open(os.path.join(OUT, f"{name}_queries.jsonl"), "w", encoding="utf-8") as f:
            for r in rows:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
        print(name, len(rows))


if __name__ == "__main__":
    main()
