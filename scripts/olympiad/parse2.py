"""Layout-aware parser for the Дарын olympiad PDFs the teacher provided.
Each question is cut out of the page by the position of its number, so neighbouring
questions and columns cannot mix. Figures are saved as PNG crops.
Output: json2/<name>.json and img/<name>-<n>.png"""
import json, os, re, sys, unicodedata
import pdfplumber

SRC = '/home/claude/olymp'
os.makedirs(f'{SRC}/json2', exist_ok=True); os.makedirs(f'{SRC}/img', exist_ok=True)
KZ = set('әіңғүұқөһӘІҢҒҮҰҚӨҺ')
CYR = str.maketrans({'А': 'A', 'В': 'B', 'С': 'C', 'Д': 'D', 'Е': 'E'})
OPT = re.compile(r'^([A-Ea-e])\s*[).]\s*(.*)$')
OPT_BARE = re.compile(r'^([A-E])\s+(\S.*)$')
FIGWORD = re.compile(r'сурет|рисун|фигур|пішін|кесте|таблиц|figure|picture|diagram|график|схем|карт[аеуы]|изображ|сызба|бейне|шаршы тор', re.I)
TABLE_FILES = {'history_5', 'history_6'}

def clean(s):
    s = unicodedata.normalize('NFKC', s).replace('⁠', '').replace(' ', ' ').strip()
    s = re.sub(r'^([АВСДЕ])(\s*[).])', lambda m: m.group(1).translate(CYR) + m.group(2), s)
    s = re.sub(r'(?<=\s)([АВСДЕ])(\)\s)', lambda m: m.group(1).translate(CYR) + m.group(2), s)
    return s

SUBS = [(r'\bCO2\b', 'CO₂'), (r'\bO2\b', 'O₂'), (r'\bN2\b', 'N₂'), (r'\bH2O\b', 'H₂O'), (r'\bH2\b', 'H₂'), (r'\bCH4\b', 'CH₄'),
        (r'\bNO3\b', 'NO₃'), (r'\bNH4\b', 'NH₄'), (r'\bNH3\b', 'NH₃'), (r'\bC6H12O6\b', 'C₆H₁₂O₆'), (r'·r3\b', '·r³'), (r'·r2\b', '·r²'), (r'(\d)\s?(см|м|км|мм)2\b', r'\1 \2²'), (r'(\d)\s?(см|м|мм)3\b', r'\1 \2³')]
def fix_formulas(t):
    for a, b in SUBS: t = re.sub(a, b, t)
    return t

def lang_of(s):
    if any(c in KZ for c in s): return 'kz'
    if re.search('[А-Яа-яЁё]', s): return 'ru'
    return None

HEADER = re.compile(r'^\s*((I{1,3}|[123])[\s-]*(деңгей|уровень)|Level (One|Two|Three)|Questions \d+\s*-\s*\d+|\d+\s*-\s*\d+\s*(сұрақтар|тапсырмалар|:)|\d+\s*-\s*\d+-?\s*сұрақтар|Вопросы\s+(с\s+)?\d+|𝟏|«?ДАРЫН»|РЕСПУБЛИКАН|Жалпы білім беретін|Республикалық олимпиада|РАЙОННЫЙ этап)|оцениваются в \d+ балл|ұпай беріледі\W*$|балл беріледі\W*$', re.I)

def parse_body(lines, n, bare):
    """lines of one question (without its number) → stems per language block + option sets + trailing text"""
    stems = [[]]; opt_sets = []; cur = None; trailing = []; after_blank = False
    for s in lines:
        if not s: after_blank = True; continue
        if re.fullmatch(r'\d{1,2}', s): continue
        if HEADER.search(s) and len(s) < 160: continue
        if re.match(rf'^{n}\s*[.)]\s', s):
            if cur: opt_sets.append(cur)
            cur = None; trailing = []; stems.append([re.sub(rf'^{n}\s*[.)]\s*', '', s)]); continue
        if bare and re.match(r'^[АВСДЕ]\s', s): s = s[0].translate(CYR) + s[1:]
        m = OPT.match(s) or (OPT_BARE.match(s) if bare else None)
        if m:
            parts = re.split(r'\s+(?=[A-E]\)\s*)', s) if re.search(r'\s[B-E]\)', s) else [s]
            for part in parts:
                mm = OPT.match(part) or (OPT_BARE.match(part) if bare else None)
                if not mm:
                    if cur: cur[-1][1] += ' ' + part
                    continue
                letter = mm.group(1).upper(); text = mm.group(2).strip()
                if letter == 'A' or cur is None:
                    if cur: opt_sets.append(cur)
                    if trailing and cur is not None: stems.append(trailing)
                    trailing = []; cur = []
                cur.append([letter, text])
            after_blank = False; continue
        if cur is not None:
            if cur and not trailing and not after_blank and not re.match(r'^[A-ZА-ЯӘІҢҒҮҰҚӨҺ«“"(]', s):
                cur[-1][1] = (cur[-1][1] + ' ' + s).strip()
            else:
                trailing.append(s)
        else:
            stems[-1].append(s)
        after_blank = False
    if cur: opt_sets.append(cur)
    return stems, opt_sets, trailing

def find_starts(pdf):
    """positions of question numbers 1..30 (and a second 1..30 copy if present)"""
    seqs = [[]]; expect = 1; xref = None
    for pi, page in enumerate(pdf.pages):
        words = page.extract_words(x_tolerance=1.5, y_tolerance=3)
        if not words: continue
        for w in sorted(words, key=lambda w: (round(w['top']), w['x0'])):
            t = clean(w['text'])
            m = re.match(r'^(\d{1,2})[.)]$', t)
            if not m or int(m.group(1)) != expect: continue
            if xref is None and expect == 1 and t.endswith(('.', ')')): xref = w['x0']
            if xref is not None and abs(w['x0'] - xref) < 22:
                xref = w['x0']   # follow small shifts of the number column between pages
                seqs[-1].append((pi, w['top'] - 2, expect))
                expect += 1
                if expect == 31: seqs.append([]); expect = 1
    return [s for s in seqs if s]

def region_crops(pdf, a, b):
    """list of (page_index, top, bottom) covering question a until the start of b (or document end)"""
    pi, top, _ = a
    out = []
    end_pi, end_top = (b[0], b[1]) if b else (len(pdf.pages) - 1, pdf.pages[-1].height - 30)
    while True:
        page = pdf.pages[pi]
        bottom = end_top if pi == end_pi else page.height - 28
        if bottom > top + 2: out.append((pi, top, bottom))
        if pi >= end_pi: break
        pi += 1; top = 30
    return out

def text_of(page, bbox, table, part=None):
    crop = page.crop(bbox)
    if table:
        words = crop.extract_words()
        xs = sorted(w['x0'] for w in words if re.match(r'^[AА]\)?$', w['text']))
        if xs:
            split = max(xs) - 6 if max(xs) - min(xs) > 100 else page.width * 0.53
        else:
            split = page.width * 0.53
        x0 = bbox[0] + 40
        crop = page.crop((x0, bbox[1], split, bbox[3])) if part == 'kz' else page.crop((split, bbox[1], bbox[2], bbox[3]))
    t = crop.extract_text(x_tolerance=1.5, y_tolerance=3) or ''
    return [clean(l) for l in t.split('\n')]

def figure_bbox(page, top, bottom, table, math=False):
    pool = (page.curves + page.images + page.rects) if math else page.images   # outside maths only real pictures count
    objs = [o for o in pool if o['top'] >= top - 1 and o['bottom'] <= bottom + 1]
    objs = [o for o in objs if (o['x1'] - o['x0']) * (o['bottom'] - o['top']) > 40]
    if not objs: return None
    x0 = min(o['x0'] for o in objs); x1 = max(o['x1'] for o in objs)
    y0 = min(o['top'] for o in objs); y1 = max(o['bottom'] for o in objs)
    for w in page.crop((0, top, page.width, bottom)).extract_words():   # include labels inside the drawing
        if w['x0'] >= x0 - 25 and w['x1'] <= x1 + 25 and w['top'] >= y0 - 14 and w['bottom'] <= y1 + 14:
            x0 = min(x0, w['x0']); x1 = max(x1, w['x1']); y0 = min(y0, w['top']); y1 = max(y1, w['bottom'])
    return (max(0, x0 - 8), max(0, y0 - 8), min(page.width, x1 + 8), min(page.height, y1 + 8))

def parse(name):
    subject, grade = name.rsplit('_', 1)
    table = name in TABLE_FILES
    with pdfplumber.open(f'{SRC}/{name}.pdf') as pdf:
        seqs = find_starts(pdf)
        allwords = sum(len(p.extract_words()) for p in pdf.pages)
        alltext = '\n'.join((p.extract_text() or '') for p in pdf.pages)
        bare = len(re.findall(r'(?<![A-Za-z])[A-EАВСДЕ]\s*[).]', alltext)) < 60   # options written as "A text"
        seqs = [seqs[0]] + [q for q in seqs[1:] if len(q) >= 25]   # a real second-language copy has all questions
        results = []
        for si, seq in enumerate(seqs[:2]):
            qs = []
            nxt_seq_first = seqs[si + 1][0] if si + 1 < len(seqs) else None
            for k, a in enumerate(seq):
                b = seq[k + 1] if k + 1 < len(seq) else nxt_seq_first
                crops = region_crops(pdf, a, b)
                blocks = {'kz': [], 'ru': []} if table else {'all': []}
                for (pi, top, bottom) in crops:
                    page = pdf.pages[pi]
                    for key in blocks:
                        blocks[key] += text_of(page, (0, top, page.width, bottom), table, key) + ['']
                n = a[2]
                fig = None
                if si == 0:
                    pi, top, bottom = crops[0]
                    fb = figure_bbox(pdf.pages[pi], top, bottom, table, subject == 'math')
                    if fb:
                        path = f'{SRC}/img/{name}-{n}.png'
                        pdf.pages[pi].crop(fb).to_image(resolution=150).save(path)
                        fig = os.path.basename(path)
                parsed = {}
                for key, lines in blocks.items():
                    if lines and re.match(rf'^{n}\s*[.)]?\s*', lines[0] or ''):
                        lines[0] = re.sub(rf'^{n}\s*[.)]?\s*', '', lines[0])
                    parsed[key] = parse_body(lines, n, bare)
                qs.append({'n': n, 'page': a[0] + 1, 'parsed': parsed, 'figure': fig})
            results.append(qs)
    return subject, int(grade), results, table

def preamble(name, results):
    """Scenario text printed before question 1 (biology): kz from the first copy, ru from the second"""
    out = {'kz': '', 'ru': '', 'en': ''}
    with pdfplumber.open(f'{SRC}/{name}.pdf') as pdf:
        seqs = find_starts(pdf); seqs = [seqs[0]] + [q for q in seqs[1:] if len(q) >= 25]
        for lang, seq in zip(('kz', 'ru'), seqs):
            pi, top, _ = seq[0]
            prev_end = 0
            if lang == 'ru':   # the ru copy starts after the last kz question
                last = seqs[0][-1]
                if last[0] == pi: prev_end = last[1]
            lines = text_of(pdf.pages[pi], (0, max(prev_end, 0), pdf.pages[pi].width, top), False)
            keep = []; started = False
            for l in lines:
                if re.search(r'(Уақыты|Время|мин\b|минут|\d\s*(ұпай|балл)\s*—|сынып$|класс$|^Тест|^Биология$)', l): keep = []; continue
                if l.strip(): keep.append(l)
            out[lang] = '\n'.join(keep).strip()
    return out

def strip_points(lines):
    out = []
    for s in lines:
        s = re.sub(r'^[\[(]\s*\d\s*(балл|ұпай|point)[а-я]*\s*[\])]\s*', '', s)
        if s: out.append(s)
    return out

def build(name):
    subject, grade, results, table = parse(name)
    first = results[0]; second = results[1] if len(results) > 1 else None
    out = []; carry = {'kz': [], 'ru': [], 'en': []}
    for i, q in enumerate(first):
        n = q['n']; text = {'kz': [], 'ru': [], 'en': []}; ctx = {k: list(v) for k, v in carry.items()}
        carry = {'kz': [], 'ru': [], 'en': []}
        opts_by_lang = {}
        if table:
            for lang in ('kz', 'ru'):
                stems, sets, trailing = q['parsed'][lang]
                text[lang] = strip_points(sum(stems, []))
                if sets: opts_by_lang[lang] = sets[0]
        else:
            stems, sets, trailing = q['parsed']['all']
            if subject == 'english':
                text['en'] = strip_points(sum(stems, [])); opts_by_lang['en'] = sets[0] if sets else []
                carry['en'] = trailing
            elif subject in ('kazakh', 'kazakhrus', 'biology'):
                text['kz'] = strip_points(stems[0]); opts_by_lang['kz'] = sets[0] if sets else []
                carry['kz'] = trailing
                if len(stems) > 1:  # unexpected second block: keep as part of the text
                    text['kz'] += strip_points(sum(stems[1:], []))
            else:  # math / history 7-8: kz then ru
                last = 'kz'
                for s in strip_points(stems[0]):
                    l = lang_of(s) or last; text[l].append(s); last = l
                for st in stems[1:]: text['ru'] += strip_points(st)
                if sets: opts_by_lang['kz'] = sets[0]
                if len(sets) > 1: opts_by_lang['ru'] = sets[1]
                carry['ru'] = trailing
            if second:
                q2 = next((x for x in second if x['n'] == n), None)
                if q2:
                    s2, sets2, tr2 = q2['parsed']['all']
                    text['ru'] = strip_points(sum(s2, []))
                    if sets2: opts_by_lang['ru'] = sets2[0]
                    if i + 1 < len(first): carry['ru'] = tr2
        base = opts_by_lang.get('kz') or opts_by_lang.get('en') or opts_by_lang.get('ru') or []
        options = []
        for idx, (letter, t) in enumerate(base):
            o = {'id': letter.lower()}
            for lang, sets in opts_by_lang.items():
                if idx < len(sets) and sets[idx][1]: o[lang] = sets[idx][1]
            options.append(o)
        joined = {k: fix_formulas('\n'.join(v).strip()) for k, v in text.items()}
        context = {k: fix_formulas('\n'.join(v).strip()) for k, v in ctx.items()}
        if i == 0 and subject == 'biology':
            context = {k: fix_formulas(v) for k, v in preamble(name, results).items()}
        for o in options:
            for k in ('kz', 'ru', 'en'):
                if o.get(k): o[k] = fix_formulas(o[k])
        if subject == 'english' and not context['en'] and i > 0 and re.search(r'dialogue|text|passage|story|according to', joined['en'], re.I) and out and out[-1]['context'].get('en'):
            context['en'] = out[-1]['context']['en']
        problems = []
        if len(options) != 5: problems.append(f'{len(options)} options')
        if [o['id'] for o in options] != list('abcde')[:len(options)]: problems.append('option letters')
        if any(not (o.get('kz') or o.get('en') or o.get('ru')) for o in options): problems.append('empty option')
        if any(re.search(r'\s\d{1,2}\.\s+[A-ZА-ЯӘ]', ' '.join(filter(None, [o.get('kz'), o.get('ru'), o.get('en')]))) for o in options): problems.append('option swallowed text')
        if not any(joined.values()): problems.append('no text')
        if 'ru' in opts_by_lang and 'kz' in opts_by_lang and len(opts_by_lang['ru']) != len(opts_by_lang['kz']): problems.append('kz/ru option count differs')
        if subject in ('math', 'history') and not joined['ru']: problems.append('no ru text')
        def garbled(t):
            for line in t.split('\n'):
                toks = line.split()
                if len(toks) >= 4 and sum(len(x) <= 2 for x in toks) / len(toks) > 0.6: return True
            return False
        any_text = ' \n'.join(list(joined.values()) + [' '.join(filter(None, [o.get('kz'), o.get('ru'), o.get('en')])) for o in options])
        image_mode = subject == 'math' or bool(problems) or (table and re.search(r'кесте|таблиц', joined['kz'] + joined['ru'], re.I) is not None) or (subject == 'math' and garbled(any_text))
        out.append({'n': n, 'page': q['page'], 'image_mode': image_mode, 'points': 1 if n <= 15 else 2 if n <= 25 else 3,
                    'context': context, 'text': joined, 'options': options, 'figure': q['figure'],
                    'mentions_figure': bool(FIGWORD.search(' '.join(joined.values()) + ' '.join(context.values()))),
                    'problems': problems})
    # manual corrections where the PDF prints two lines on top of each other
    FIX = {('kazakh_5', 1): 'Кірме сөздерде кездесетін дыбыстарды табыңыз.', ('kazakh_5', 16): 'Сөз ішіндегі кейінді ықпалды табыңыз.',
           ('kazakh_6', 1): 'Морфологиялық ұстаным бойынша жазылған сөзді табыңыз.', ('kazakh_6', 16): 'Дефис арқылы жасалған синоним сөзді табыңыз.'}
    for q in out:
        if (name, q['n']) in FIX: q['text']['kz'] = FIX[(name, q['n'])]
        for o in q['options']:
            for k in ('kz', 'ru', 'en'):
                if o.get(k):
                    t = re.sub(r'\s+ответ\.$', '', o[k])                       # stray word from the page footer
                    t = re.split(r'\s+(?:не )?бағалау – \d балл|\s+и оценка – \d', t)[0]  # level header glued to the last option
                    o[k] = t.strip()
    # a drawing printed after the options belongs to the next question when that one refers to it
    for i, q in enumerate(out):
        if q['figure'] and not q['image_mode'] and not q['mentions_figure']:
            nxt = out[i + 1] if i + 1 < len(out) else None
            if nxt and nxt['mentions_figure'] and not nxt['figure']:
                nxt['figure'] = q['figure']
            q['figure'] = None
    return {'file': name, 'subject': subject, 'grade': grade, 'questions': out}

if __name__ == '__main__':
    names = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(SRC) if f.endswith('.pdf'))
    tot = 0; bad = 0
    for name in names:
        d = build(name)
        json.dump(d, open(f'{SRC}/json2/{name}.json', 'w'), ensure_ascii=False, indent=1)
        probs = {q['n']: q['problems'] for q in d['questions'] if q['problems']}
        figs = [q['n'] for q in d['questions'] if q['figure']]
        tot += len(d['questions']); bad += len(probs)
        print(f"{name:12s} q={len(d['questions'])} figs={figs} problems={probs}")
    print('total', tot, 'with problems', bad)

def render_question(name, n, seq_index=0, out=None, resolution=130):
    """Render the whole question region (all pages it spans) into one PNG."""
    from PIL import Image
    with pdfplumber.open(f'{SRC}/{name}.pdf') as pdf:
        seqs = find_starts(pdf)
        seqs = [seqs[0]] + [q for q in seqs[1:] if len(q) >= 25]
        seq = seqs[seq_index]
        k = next(i for i, a in enumerate(seq) if a[2] == n)
        b = seq[k + 1] if k + 1 < len(seq) else (seqs[seq_index + 1][0] if seq_index + 1 < len(seqs) else None)
        parts = []
        # formulas such as systems of equations rise above the question number: shift the cut up a little
        # formulas such as systems of equations rise above the question number: start the cut at the
        # top of any word that vertically overlaps the number line (the previous question ends above it)
        def lift(a):
            if not a: return a
            pi, top, n = a; nt = top + 2
            ws = pdf.pages[pi].extract_words(x_tolerance=1.5, y_tolerance=3)
            over = [w['top'] for w in ws if w['top'] < nt and w['bottom'] > nt + 4]
            return (pi, min([top] + [t - 2 for t in over]), n)
        sa = lift(seq[k]); sb = lift(b)
        for (pi, top, bottom) in region_crops(pdf, sa, sb):
            page = pdf.pages[pi]
            im = page.crop((20, top, page.width - 20, bottom)).to_image(resolution=resolution).original.convert('RGB')
            # paint over section headers ("16-25 сұрақтар …") inside the cut-out
            from PIL import ImageDraw
            dr = ImageDraw.Draw(im); sc = resolution / 72
            for ln in page.crop((20, top, page.width - 20, bottom)).extract_text_lines():
                t = clean(ln['text'])
                if HEADER.search(t) and len(t) < 160:
                    dr.rectangle([(ln['x0'] - 20 - 2) * sc, (ln['top'] - top - 2) * sc, (ln['x1'] - 20 + 2) * sc, (ln['bottom'] - top + 2) * sc], fill='white')
            parts.append(im)
        # trim empty space at the bottom of each part
        def trim(im):
            g = im.convert('L'); w, h = g.size; px = g.load()
            last = h - 1
            while last > 0 and all(px[x, last] > 245 for x in range(0, w, 3)): last -= 1
            left = 0
            while left < w - 1 and all(px[left, y] > 245 for y in range(0, h, 3)): left += 1
            right = w - 1
            while right > left and all(px[right, y] > 245 for y in range(0, h, 3)): right -= 1
            return im.crop((max(0, left - 10), 0, min(w, right + 10), min(h, last + 12)))
        parts = [trim(p) for p in parts]
        W = max(p.width for p in parts); H = sum(p.height for p in parts)
        canvas = Image.new('RGB', (W, H), 'white'); y = 0
        for p in parts: canvas.paste(p, (0, y)); y += p.height
        out = out or f'{SRC}/img/{name}-{n}-full{"-ru" if seq_index else ""}.png'
        canvas.save(out, optimize=True)
        return out
