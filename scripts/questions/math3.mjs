// MATH WORLD practice bank, grades 8–9 (templates; every answer is computed).
export function more3(gen, { L, opts, dec, fr, gcd, ri, pick, neg, sgn, par }) {
  const T = (kz, ru, en) => L(kz, ru, en);
  const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
  const C = (n, k) => fact(n) / (fact(k) * fact(n - k));

  // ===================================================================== GRADE 8
  gen('m8-algfrac', 'medium', 'application', 5, (r) => {
    const a = ri(r, 2, 9), k = ri(r, 2, 6);
    return { q: T(`Бөлшекті қысқарт: (${k}x + ${k * a}) / ${k}`, `Сократите дробь (${k}x + ${k * a}) / ${k}`, `Simplify (${k}x + ${k * a}) / ${k}`), o: [`x + ${a}`, `x + ${k * a}`, `${k}x + ${a}`, `x + ${a + k}`], e: T(`Алымнан ${k}-ні шығарамыз: ${k}(x + ${a}) / ${k} = x + ${a}.`, `Выносим ${k} в числителе: ${k}(x + ${a}) / ${k} = x + ${a}.`, `Factor ${k} out of the top: ${k}(x + ${a}) / ${k} = x + ${a}.`) };
  });
  gen('m8-algfrac', 'medium', 'application', 5, (r) => {
    const a = ri(r, 1, 9);
    return { q: T(`Бөлшекті қысқарт: (x² − ${a * a}) / (x − ${a})`, `Сократите дробь (x² − ${a * a}) / (x − ${a})`, `Simplify (x² − ${a * a}) / (x − ${a})`), o: [`x + ${a}`, `x − ${a}`, `x + ${a * a}`, `x`], e: T(`x² − ${a * a} = (x − ${a})(x + ${a}); (x − ${a})-ке қысқартамыз: x + ${a} (x ≠ ${a}).`, `x² − ${a * a} = (x − ${a})(x + ${a}); сокращаем на (x − ${a}): x + ${a} (x ≠ ${a}).`, `x² − ${a * a} = (x − ${a})(x + ${a}); cancel (x − ${a}) to get x + ${a} (x ≠ ${a}).`) };
  });
  gen('m8-algfrac', 'easy', 'understanding', 5, (r) => {
    const a = ri(r, -9, 9); if (!a) return null;
    return { q: T(`5 / (x ${sgn(-a)}) бөлшегі x-тің қай мәнінде мағынасын жоғалтады?`, `При каком x дробь 5 / (x ${sgn(-a)}) не имеет смысла?`, `For which x is 5 / (x ${sgn(-a)}) undefined?`), fill: neg(a), e: T(`Бөлім нөлге тең болмауы керек: x ${sgn(-a)} = 0 → x = ${a}.`, `Знаменатель не может быть равен нулю: x ${sgn(-a)} = 0 → x = ${a}.`, `The denominator cannot be zero: x ${sgn(-a)} = 0 → x = ${a}.`) };
  });

  gen('m8-quadexpr', 'medium', 'application', 5, (r) => {
    const p = ri(r, 1, 9), q = ri(r, 1, 9); if (p === q) return null;
    return { q: T(`Көбейткіштерге жікте: x² + ${p + q}x + ${p * q}`, `Разложите на множители: x² + ${p + q}x + ${p * q}`, `Factorise: x² + ${p + q}x + ${p * q}`), o: [`(x + ${p})(x + ${q})`, `(x − ${p})(x − ${q})`, `(x + ${p + q})(x + 1)`, `(x + ${p * q})(x + 1)`], e: T(`Қосындысы ${p + q}, көбейтіндісі ${p * q} болатын сандар: ${p} және ${q}.`, `Числа с суммой ${p + q} и произведением ${p * q}: ${p} и ${q}.`, `Two numbers with sum ${p + q} and product ${p * q}: ${p} and ${q}.`) };
  });
  gen('m8-quadexpr', 'medium', 'understanding', 5, (r) => {
    const h = ri(r, 1, 6), k = ri(r, -9, 9); const b = 2 * h, c = h * h + k;
    return { q: T(`x² + ${b}x + ${c} үшмүшесінен толық квадратты бөліп шығар.`, `Выделите полный квадрат: x² + ${b}x + ${c}`, `Complete the square: x² + ${b}x + ${c}`), o: [`(x + ${h})² ${sgn(k)}`, `(x + ${b})² ${sgn(c - b * b)}`, `(x − ${h})² ${sgn(k)}`, `(x + ${h})² ${sgn(c)}`], e: T(`x² + ${b}x + ${c} = (x + ${h})² − ${h * h} + ${c} = (x + ${h})² ${sgn(k)}.`, `x² + ${b}x + ${c} = (x + ${h})² − ${h * h} + ${c} = (x + ${h})² ${sgn(k)}.`, `x² + ${b}x + ${c} = (x + ${h})² − ${h * h} + ${c} = (x + ${h})² ${sgn(k)}.`) };
  });
  gen('m8-quadexpr', 'hard', 'logic', 5, (r) => {
    const h = ri(r, 1, 8), k = ri(r, -10, 10);
    return { q: T(`x² ${sgn(-2 * h)}x ${sgn(h * h + k)} өрнегінің ең кіші мәнін тап.`, `Найдите наименьшее значение выражения x² ${sgn(-2 * h)}x ${sgn(h * h + k)}.`, `Find the least value of x² ${sgn(-2 * h)}x ${sgn(h * h + k)}.`), fill: neg(k), e: T(`= (x − ${h})² ${sgn(k)} ≥ ${k}; x = ${h} болғанда ең кіші мән ${k}.`, `= (x − ${h})² ${sgn(k)} ≥ ${k}; наименьшее значение ${k} при x = ${h}.`, `= (x − ${h})² ${sgn(k)} ≥ ${k}; the minimum ${k} is reached at x = ${h}.`) };
  });

  gen('m8-root', 'easy', 'knowledge', 5, (r) => {
    const a = ri(r, 2, 20);
    return { q: T(`√${a * a} неге тең?`, `Чему равен √${a * a}?`, `What is √${a * a}?`), fill: [a], e: T(`${a}² = ${a * a}, сондықтан √${a * a} = ${a}.`, `${a}² = ${a * a}, поэтому √${a * a} = ${a}.`, `${a}² = ${a * a}, so √${a * a} = ${a}.`) };
  });
  gen('m8-root', 'medium', 'application', 5, (r) => {
    const k = pick(r, [2, 3, 5, 6, 7]), m = ri(r, 2, 6);
    return { q: T(`Түбір астынан көбейткішті шығар: √${k * m * m}`, `Вынесите множитель из-под корня: √${k * m * m}`, `Simplify √${k * m * m}`), o: [`${m}√${k}`, `${k}√${m}`, `${m * m}√${k}`, `√${k * m}`], e: T(`${k * m * m} = ${m * m} · ${k}; √${m * m} = ${m} → ${m}√${k}.`, `${k * m * m} = ${m * m} · ${k}; √${m * m} = ${m} → ${m}√${k}.`, `${k * m * m} = ${m * m} × ${k} and √${m * m} = ${m}, so ${m}√${k}.`) };
  });
  gen('m8-root', 'medium', 'understanding', 5, (r) => {
    const n = ri(r, 5, 99); const s = Math.floor(Math.sqrt(n)); if (s * s === n) return null;
    return { q: T(`√${n} қай екі қатар бүтін санның арасында жатыр?`, `Между какими соседними целыми числами лежит √${n}?`, `Between which consecutive integers does √${n} lie?`), o: [`${s} және ${s + 1}`.replace('және', '/'), `${s - 1} / ${s}`, `${s + 1} / ${s + 2}`, `${Math.floor(n / 2)} / ${Math.floor(n / 2) + 1}`].map((x) => T(x.replace('/', 'және'), x.replace('/', 'и'), x.replace('/', 'and'))), e: T(`${s}² = ${s * s} < ${n} < ${(s + 1) ** 2} = ${s + 1}², сондықтан ${s} < √${n} < ${s + 1}.`, `${s}² = ${s * s} < ${n} < ${(s + 1) ** 2} = ${s + 1}², значит ${s} < √${n} < ${s + 1}.`, `${s}² = ${s * s} < ${n} < ${(s + 1) ** 2} = ${s + 1}², so ${s} < √${n} < ${s + 1}.`) };
  });

  gen('m8-quadeq', 'medium', 'application', 5, (r) => {
    const x1 = ri(r, -9, 9), x2 = ri(r, -9, 9); if (x1 === x2) return null; const b = -(x1 + x2), c = x1 * x2;
    const pair = (a, bb) => `${Math.min(a, bb)}; ${Math.max(a, bb)}`;
    return { q: T(`Теңдеуді шеш: x² ${b ? sgn(b) + 'x' : ''} ${c ? sgn(c) : ''} = 0`.replace(/\s+/g, ' '), `Решите уравнение: x² ${b ? sgn(b) + 'x' : ''} ${c ? sgn(c) : ''} = 0`.replace(/\s+/g, ' '), `Solve: x² ${b ? sgn(b) + 'x' : ''} ${c ? sgn(c) : ''} = 0`.replace(/\s+/g, ' ')), o: [pair(x1, x2), pair(-x1, -x2), pair(x1, -x2), pair(x1 + 1, x2 + 1)].filter((v, i, a) => a.indexOf(v) === i).length === 4 ? [pair(x1, x2), pair(-x1, -x2), pair(x1, -x2), pair(x1 + 1, x2 + 1)] : null, e: T(`Виет теоремасы: x₁ + x₂ = ${-b}, x₁·x₂ = ${c} → ${pair(x1, x2)}.`, `По теореме Виета: x₁ + x₂ = ${-b}, x₁·x₂ = ${c} → ${pair(x1, x2)}.`, `By Vieta: x₁ + x₂ = ${-b}, x₁x₂ = ${c} → ${pair(x1, x2)}.`) };
  });
  gen('m8-quadeq', 'medium', 'understanding', 5, (r) => {
    const a = ri(r, 1, 4), b = ri(r, -9, 9), c = ri(r, -9, 9); const D = b * b - 4 * a * c; const n = D > 0 ? 2 : D === 0 ? 1 : 0;
    const words = [T('түбірі жоқ', 'нет корней', 'no roots'), T('бір түбір', 'один корень', 'one root'), T('екі түбір', 'два корня', 'two roots')];
    return { q: T(`${a === 1 ? '' : a}x² ${sgn(b)}x ${sgn(c)} = 0 теңдеуінің неше түбірі бар?`, `Сколько корней у уравнения ${a === 1 ? '' : a}x² ${sgn(b)}x ${sgn(c)} = 0?`, `How many roots does ${a === 1 ? '' : a}x² ${sgn(b)}x ${sgn(c)} = 0 have?`), o: [words[n], ...words.filter((_, i) => i !== n), T('шексіз көп', 'бесконечно много', 'infinitely many')], e: T(`D = b² − 4ac = ${b * b} − ${4 * a * c} = ${D}${D > 0 ? ' > 0' : D === 0 ? ' = 0' : ' < 0'}.`, `D = b² − 4ac = ${b * b} − ${4 * a * c} = ${D}${D > 0 ? ' > 0' : D === 0 ? ' = 0' : ' < 0'}.`, `D = b² − 4ac = ${b * b} − ${4 * a * c} = ${D}${D > 0 ? ' > 0' : D === 0 ? ' = 0' : ' < 0'}.`) };
  });
  gen('m8-quadeq', 'hard', 'application', 5, (r) => {
    const x1 = ri(r, -9, 9), x2 = ri(r, -9, 9); const b = -(x1 + x2), c = x1 * x2; if (!c || !b) return null;
    return { q: T(`x² ${sgn(b)}x ${sgn(c)} = 0 теңдеуінің түбірлерінің қосындысын тап.`, `Найдите сумму корней уравнения x² ${sgn(b)}x ${sgn(c)} = 0.`, `Find the sum of the roots of x² ${sgn(b)}x ${sgn(c)} = 0.`), fill: neg(-b), e: T(`Виет теоремасы: x₁ + x₂ = −b = ${-b}.`, `По теореме Виета x₁ + x₂ = −b = ${-b}.`, `Vieta: x₁ + x₂ = −b = ${-b}.`) };
  });

  gen('m8-funcs', 'easy', 'application', 5, (r) => {
    const k = ri(r, -24, 24), x = pick(r, [1, 2, 3, 4, 6, -2, -3]); if (!k || k % x) return null;
    return { q: T(`y = ${k}/x функциясы үшін x = ${x} болғанда y неге тең?`, `Для функции y = ${k}/x найдите y при x = ${x}.`, `For y = ${k}/x, find y when x = ${x}.`), fill: neg(k / x), e: T(`${k} : ${par(x)} = ${k / x}.`, `${k} : ${par(x)} = ${k / x}.`, `${k} ÷ ${par(x)} = ${k / x}.`) };
  });
  gen('m8-funcs', 'medium', 'understanding', 5, (r, i) => {
    const items = [
      [T('y = x² графигі қалай аталады?', 'Как называется график y = x²?', 'What is the graph of y = x² called?'), T('парабола', 'парабола', 'a parabola'), [T('гипербола', 'гипербола', 'a hyperbola'), T('түзу', 'прямая', 'a straight line'), T('шеңбер', 'окружность', 'a circle')]],
      [T('y = k/x (k ≠ 0) графигі қалай аталады?', 'Как называется график y = k/x (k ≠ 0)?', 'What is the graph of y = k/x (k ≠ 0) called?'), T('гипербола', 'гипербола', 'a hyperbola'), [T('парабола', 'парабола', 'a parabola'), T('түзу', 'прямая', 'a straight line'), T('сәуле', 'луч', 'a ray')]],
      [T('y = √x функциясының анықталу облысы?', 'Область определения функции y = √x?', 'What is the domain of y = √x?'), 'x ≥ 0', ['x > 0', T('барлық сандар', 'все числа', 'all numbers'), 'x ≤ 0']],
      [T('y = x² функциясының мәндер облысы?', 'Множество значений функции y = x²?', 'What is the range of y = x²?'), 'y ≥ 0', ['y > 0', T('барлық сандар', 'все числа', 'all numbers'), 'y ≤ 0']],
      [T('y = 6/x графигі қай ширектерде жатыр?', 'В каких четвертях лежит график y = 6/x?', 'Which quadrants does y = 6/x lie in?'), 'I, III', ['II, IV', 'I, II', 'III, IV']],
    ][i % 5];
    return { q: items[0], o: [items[1], ...items[2]], e: T('Функцияның графигі мен қасиеттерін Графиктер зерттеушісінде тексеріп көр.', 'Проверьте график и свойства функции в «Исследователе графиков».', 'Check the graph and its properties in the Graph Explorer.') };
  });
  gen('m8-funcs', 'medium', 'application', 5, (r) => {
    const x = ri(r, -6, 6); const y = x * x; const on = r() < 0.5; const yy = on ? y : y + ri(r, 1, 4);
    return { q: T(`A(${x}; ${yy}) нүктесі y = x² графигінде жата ма?`, `Принадлежит ли точка A(${x}; ${yy}) графику y = x²?`, `Does A(${x}; ${yy}) lie on y = x²?`), o: on ? [T('иә', 'да', 'yes'), T('жоқ', 'нет', 'no')] : [T('жоқ', 'нет', 'no'), T('иә', 'да', 'yes')], e: T(`${par(x)}² = ${y}${on ? ' — жатады' : ` ≠ ${yy} — жатпайды`}.`, `${par(x)}² = ${y}${on ? ' — принадлежит' : ` ≠ ${yy} — не принадлежит`}.`, `${par(x)}² = ${y}${on ? ' — yes' : ` ≠ ${yy} — no`}.`) };
  });

  gen('m8-sys', 'medium', 'application', 5, (r) => {
    const x = ri(r, -6, 9), y = ri(r, -6, 9); const s = x + y, d = x - y;
    return { q: T(`Жүйені шеш: x + y = ${s}, x − y = ${d}. x неге тең?`, `Решите систему: x + y = ${s}, x − y = ${d}. Найдите x.`, `Solve: x + y = ${s}, x − y = ${d}. Find x.`), fill: neg(x), e: T(`Теңдеулерді қосамыз: 2x = ${s + d} → x = ${x} (ал y = ${y}).`, `Складываем уравнения: 2x = ${s + d} → x = ${x} (и y = ${y}).`, `Add the equations: 2x = ${s + d} → x = ${x} (and y = ${y}).`) };
  });
  gen('m8-sys', 'medium', 'application', 5, (r) => {
    const x = ri(r, -5, 8), y = ri(r, -5, 8), a = ri(r, 2, 4); const c1 = a * x + y, c2 = x - y;
    return { q: T(`Жүйені шеш: ${a}x + y = ${c1}, x − y = ${c2}. y неге тең?`, `Решите систему: ${a}x + y = ${c1}, x − y = ${c2}. Найдите y.`, `Solve: ${a}x + y = ${c1}, x − y = ${c2}. Find y.`), fill: neg(y), e: T(`Қосамыз: ${a + 1}x = ${c1 + c2} → x = ${x}; y = x − ${par(c2)} = ${y}.`, `Складываем: ${a + 1}x = ${c1 + c2} → x = ${x}; y = x − ${par(c2)} = ${y}.`, `Add: ${a + 1}x = ${c1 + c2} → x = ${x}; then y = x − ${par(c2)} = ${y}.`) };
  });
  gen('m8-sys', 'hard', 'logic', 5, (r) => {
    const big = ri(r, 3, 15), small = ri(r, 2, 12), nb = ri(r, 1, 5), ns = ri(r, 1, 5), mb = ri(r, 1, 5), ms = ri(r, 1, 5); if (nb * ms === ns * mb) return null;
    const t1 = nb * big + ns * small, t2 = mb * big + ms * small;
    return { q: T(`${nb} дәптер мен ${ns} қалам ${t1} теңге, ал ${mb} дәптер мен ${ms} қалам ${t2} теңге тұрады (×10 теңге). Бір дәптер неше (×10 теңге) тұрады?`, `${nb} тетради и ${ns} ручки стоят ${t1}, а ${mb} тетради и ${ms} ручки — ${t2} (в десятках тенге). Сколько стоит тетрадь (в десятках тенге)?`, `${nb} notebooks and ${ns} pens cost ${t1}; ${mb} notebooks and ${ms} pens cost ${t2} (tens of tenge). How much is one notebook (tens of tenge)?`), fill: [big], e: T(`Жүйе: ${nb}x + ${ns}y = ${t1}, ${mb}x + ${ms}y = ${t2}. Шешімі: x = ${big}, y = ${small}.`, `Система: ${nb}x + ${ns}y = ${t1}, ${mb}x + ${ms}y = ${t2}. Решение: x = ${big}, y = ${small}.`, `System: ${nb}x + ${ns}y = ${t1}, ${mb}x + ${ms}y = ${t2}. Solution: x = ${big}, y = ${small}.`) };
  });

  const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]];
  gen('m8-pyth', 'easy', 'application', 5, (r) => {
    const [a, b, c] = pick(r, triples);
    return { q: T(`Тікбұрышты үшбұрыштың катеттері ${a} және ${b}. Гипотенузасын тап.`, `Катеты прямоугольного треугольника ${a} и ${b}. Найдите гипотенузу.`, `The legs of a right triangle are ${a} and ${b}. Find the hypotenuse.`), fill: [c], e: T(`c² = ${a}² + ${b}² = ${a * a + b * b} → c = ${c}.`, `c² = ${a}² + ${b}² = ${a * a + b * b} → c = ${c}.`, `c² = ${a}² + ${b}² = ${a * a + b * b} → c = ${c}.`) };
  });
  gen('m8-pyth', 'medium', 'application', 5, (r) => {
    const [a, b, c] = pick(r, triples); const k = pick(r, [1, 2]);
    return { q: T(`Гипотенузасы ${c * k}, бір катеті ${a * k}. Екінші катетті тап.`, `Гипотенуза ${c * k}, один катет ${a * k}. Найдите другой катет.`, `The hypotenuse is ${c * k} and one leg is ${a * k}. Find the other leg.`), fill: [b * k], e: T(`b² = ${c * k}² − ${a * k}² = ${(c * k) ** 2 - (a * k) ** 2} → b = ${b * k}.`, `b² = ${c * k}² − ${a * k}² = ${(c * k) ** 2 - (a * k) ** 2} → b = ${b * k}.`, `b² = ${c * k}² − ${a * k}² = ${(c * k) ** 2 - (a * k) ** 2} → b = ${b * k}.`) };
  });
  gen('m8-pyth', 'medium', 'logic', 5, (r) => {
    const [a, b, c] = pick(r, triples); const k = ri(r, 1, 3); const wrong = r() < 0.5; const cc = wrong ? c * k + 1 : c * k;
    return { q: T(`Қабырғалары ${a * k}, ${b * k}, ${cc} үшбұрыш тікбұрышты ма?`, `Является ли треугольник со сторонами ${a * k}, ${b * k}, ${cc} прямоугольным?`, `Is a triangle with sides ${a * k}, ${b * k}, ${cc} right-angled?`), o: wrong ? [T('жоқ', 'нет', 'no'), T('иә', 'да', 'yes')] : [T('иә', 'да', 'yes'), T('жоқ', 'нет', 'no')], e: T(`${a * k}² + ${b * k}² = ${(a * k) ** 2 + (b * k) ** 2}, ${cc}² = ${cc * cc}: ${wrong ? 'тең емес' : 'тең'} (Пифагорға кері теорема).`, `${a * k}² + ${b * k}² = ${(a * k) ** 2 + (b * k) ** 2}, ${cc}² = ${cc * cc}: ${wrong ? 'не равны' : 'равны'} (обратная теорема Пифагора).`, `${a * k}² + ${b * k}² = ${(a * k) ** 2 + (b * k) ** 2} and ${cc}² = ${cc * cc}: ${wrong ? 'not equal' : 'equal'} (converse of Pythagoras).`) };
  });

  gen('m8-quad', 'easy', 'application', 5, (r) => {
    const a = ri(r, 3, 15), h = ri(r, 2, 12);
    return { q: T(`Параллелограммның табаны ${a} см, биіктігі ${h} см. Ауданы неге тең (см²)?`, `Основание параллелограмма ${a} см, высота ${h} см. Найдите площадь (см²).`, `A parallelogram has base ${a} cm and height ${h} cm. Find its area (cm²).`), fill: [a * h], e: T(`S = a · h = ${a} · ${h} = ${a * h} см².`, `S = a · h = ${a} · ${h} = ${a * h} см².`, `A = base × height = ${a * h} cm².`) };
  });
  gen('m8-quad', 'medium', 'application', 5, (r) => {
    const a = ri(r, 4, 16), b = ri(r, 2, 14), h = 2 * ri(r, 1, 8); if (a === b) return null;
    return { q: T(`Трапецияның табандары ${a} см және ${b} см, биіктігі ${h} см. Ауданы неге тең (см²)?`, `Основания трапеции ${a} см и ${b} см, высота ${h} см. Найдите площадь (см²).`, `A trapezium has parallel sides ${a} cm and ${b} cm and height ${h} cm. Find its area (cm²).`), fill: [((a + b) * h) / 2], e: T(`S = (a + b)/2 · h = ${(a + b) / 2} · ${h} = ${((a + b) * h) / 2} см².`, `S = (a + b)/2 · h = ${((a + b) * h) / 2} см².`, `A = (a + b)/2 × h = ${((a + b) * h) / 2} cm².`) };
  });
  gen('m8-quad', 'medium', 'understanding', 5, (r) => {
    const d1 = 2 * ri(r, 2, 10), d2 = 2 * ri(r, 2, 10);
    return { q: T(`Ромбтың диагональдары ${d1} см және ${d2} см. Ауданы неге тең (см²)?`, `Диагонали ромба ${d1} см и ${d2} см. Найдите площадь (см²).`, `A rhombus has diagonals ${d1} cm and ${d2} cm. Find its area (cm²).`), o: opts((d1 * d2) / 2, [d1 * d2, d1 + d2, 2 * (d1 + d2)], r), e: T(`S = d₁ · d₂ / 2 = ${d1} · ${d2} : 2 = ${(d1 * d2) / 2} см².`, `S = d₁ · d₂ / 2 = ${(d1 * d2) / 2} см².`, `A = d₁ × d₂ ÷ 2 = ${(d1 * d2) / 2} cm².`) };
  });

  gen('m8-similar', 'medium', 'application', 5, (r) => {
    const k = ri(r, 2, 4), a = ri(r, 2, 9), b = ri(r, 2, 9);
    return { q: T(`△ABC ~ △DEF, ұқсастық коэффициенті ${k} (DEF үлкен). AB = ${a}, BC = ${b}. EF неге тең?`, `△ABC ~ △DEF, коэффициент подобия ${k} (DEF больше). AB = ${a}, BC = ${b}. Найдите EF.`, `△ABC ~ △DEF with scale factor ${k} (DEF is larger). AB = ${a}, BC = ${b}. Find EF.`), fill: [b * k], e: T(`EF = ${k} · BC = ${k} · ${b} = ${b * k}.`, `EF = ${k} · BC = ${b * k}.`, `EF = ${k} × BC = ${b * k}.`) };
  });
  gen('m8-similar', 'hard', 'understanding', 5, (r) => {
    const k = ri(r, 2, 5), s = ri(r, 2, 12);
    return { q: T(`Ұқсас үшбұрыштардың ұқсастық коэффициенті ${k}. Кішісінің ауданы ${s} см². Үлкенінің ауданы неге тең?`, `Коэффициент подобия треугольников ${k}. Площадь меньшего ${s} см². Найдите площадь большего.`, `Similar triangles have scale factor ${k}. The smaller area is ${s} cm². Find the larger area.`), o: opts(s * k * k, [s * k, s * k * k * k, s + k], r), e: T(`Аудандар қатынасы k² = ${k * k}: ${s} · ${k * k} = ${s * k * k} см².`, `Площади относятся как k² = ${k * k}: ${s * k * k} см².`, `Areas scale by k² = ${k * k}: ${s * k * k} cm².`) };
  });
  gen('m8-similar', 'medium', 'application', 5, (r) => {
    const h = ri(r, 2, 6), sh = ri(r, 2, 5), tsh = sh * ri(r, 2, 6);
    return { q: T(`Биіктігі ${h} м бағананың көлеңкесі ${sh} м. Дәл сол сәтте ағаштың көлеңкесі ${tsh} м. Ағаштың биіктігі неше метр?`, `Столб высотой ${h} м отбрасывает тень ${sh} м. В тот же момент тень дерева ${tsh} м. Какова высота дерева?`, `A ${h} m pole casts a ${sh} m shadow. At the same moment a tree casts a ${tsh} m shadow. How tall is the tree?`), fill: [(h * tsh) / sh], e: T(`Үшбұрыштар ұқсас: x / ${tsh} = ${h} / ${sh} → x = ${(h * tsh) / sh} м.`, `Треугольники подобны: x / ${tsh} = ${h} / ${sh} → x = ${(h * tsh) / sh} м.`, `Similar triangles: x / ${tsh} = ${h} / ${sh} → x = ${(h * tsh) / sh} m.`) };
  });

  gen('m8-circle', 'medium', 'knowledge', 5, (r) => {
    const c = 2 * ri(r, 15, 85);
    return { q: T(`Центрлік бұрыш ${c}°. Сол доғаға тірелген іштей сызылған бұрыш неге тең?`, `Центральный угол ${c}°. Найдите вписанный угол, опирающийся на ту же дугу.`, `A central angle is ${c}°. Find the inscribed angle on the same arc.`), fill: [c / 2], e: T(`Іштей сызылған бұрыш центрлік бұрыштың жартысына тең: ${c / 2}°.`, `Вписанный угол равен половине центрального: ${c / 2}°.`, `An inscribed angle is half the central angle: ${c / 2}°.`) };
  });
  gen('m8-circle', 'medium', 'understanding', 5, () => ({ q: T('Диаметрге тірелген іштей сызылған бұрыш неге тең?', 'Чему равен вписанный угол, опирающийся на диаметр?', 'What is an inscribed angle standing on a diameter?'), o: ['90°', '180°', '45°', '60°'], e: T('Диаметр 180° доғаны қияды, іштей сызылған бұрыш оның жартысы — 90°.', 'Диаметр стягивает дугу 180°, вписанный угол равен половине — 90°.', 'A diameter cuts off a 180° arc; the inscribed angle is half of that — 90°.') }));
  gen('m8-circle', 'hard', 'application', 5, (r) => {
    const [a, b, c] = pick(r, triples.slice(0, 6));
    return { q: T(`Радиусы ${a} шеңберге центрден ${c} қашықтықтағы нүктеден жанама жүргізілді. Жанама кесіндісінің ұзындығы?`, `Из точки на расстоянии ${c} от центра окружности радиуса ${a} проведена касательная. Найдите длину отрезка касательной.`, `From a point ${c} from the centre of a circle of radius ${a}, a tangent is drawn. Find the length of the tangent segment.`), fill: [b], e: T(`Радиус жанамаға перпендикуляр: √(${c}² − ${a}²) = ${b}.`, `Радиус перпендикулярен касательной: √(${c}² − ${a}²) = ${b}.`, `The radius is perpendicular to the tangent: √(${c}² − ${a}²) = ${b}.`) };
  });
  // the single fixed question above is only allowed once; top up with radius/chord questions
  gen('m8-circle', 'medium', 'application', 4, (r) => {
    const [a, b, c] = pick(r, triples); const h = a, half = b;
    return { q: T(`Радиусы ${c} шеңберде центрден ${h} қашықтықта хорда жүргізілген. Хорданың ұзындығы?`, `В окружности радиуса ${c} проведена хорда на расстоянии ${h} от центра. Найдите длину хорды.`, `A chord is ${h} from the centre of a circle of radius ${c}. Find its length.`), fill: [2 * half], e: T(`Жарты хорда = √(${c}² − ${h}²) = ${half}; хорда = ${2 * half}.`, `Половина хорды = √(${c}² − ${h}²) = ${half}; хорда = ${2 * half}.`, `Half the chord = √(${c}² − ${h}²) = ${half}; the chord is ${2 * half}.`) };
  });

  gen('m8-stat', 'easy', 'application', 5, (r) => {
    const vals = [2, 3, 4, 5]; const f = vals.map(() => ri(r, 1, 8)); const n = f.reduce((a, b) => a + b, 0); const sum = vals.reduce((a, v, i) => a + v * f[i], 0); if (sum % n) return null;
    return { q: T(`Бағалар жиілігі: «2» — ${f[0]}, «3» — ${f[1]}, «4» — ${f[2]}, «5» — ${f[3]}. Орташа баға?`, `Частоты оценок: «2» — ${f[0]}, «3» — ${f[1]}, «4» — ${f[2]}, «5» — ${f[3]}. Найдите среднюю оценку.`, `Grade frequencies: 2 — ${f[0]}, 3 — ${f[1]}, 4 — ${f[2]}, 5 — ${f[3]}. Find the mean grade.`), fill: [sum / n], e: T(`(2·${f[0]} + 3·${f[1]} + 4·${f[2]} + 5·${f[3]}) : ${n} = ${sum} : ${n} = ${sum / n}.`, `(2·${f[0]} + 3·${f[1]} + 4·${f[2]} + 5·${f[3]}) : ${n} = ${sum / n}.`, `(2·${f[0]} + 3·${f[1]} + 4·${f[2]} + 5·${f[3]}) ÷ ${n} = ${sum / n}.`) };
  });
  gen('m8-stat', 'medium', 'understanding', 5, (r) => {
    const xs = Array.from({ length: 6 }, () => ri(r, 1, 30)); const s = [...xs].sort((a, b) => a - b); const med = (s[2] + s[3]) / 2;
    return { q: T(`${xs.join(', ')} қатарының медианасын тап.`, `Найдите медиану ряда ${xs.join(', ')}.`, `Find the median of ${xs.join(', ')}.`), o: opts(med, [s[2], s[3] === s[2] ? s[3] + 1 : s[3], xs.reduce((a, b) => a + b, 0) / 6], r, true), e: T(`Реттелген қатар: ${s.join(', ')}. Мүше саны жұп — ортаңғы екеуінің ортасы: (${s[2]} + ${s[3]}) : 2 = ${dec(med)[0]}.`, `Упорядочим: ${s.join(', ')}. Членов чётное число — среднее двух средних: (${s[2]} + ${s[3]}) : 2 = ${dec(med)[1]}.`, `Sorted: ${s.join(', ')}. An even count, so average the middle two: (${s[2]} + ${s[3]}) ÷ 2 = ${med}.`) };
  });
  gen('m8-stat', 'medium', 'application', 5, (r) => {
    const n = pick(r, [20, 25, 40, 50]), k = ri(r, 1, n - 1); const p = (k / n) * 100; if (!Number.isInteger(p)) return null;
    return { q: T(`${n} оқушының ${k}-і олимпиадаға қатысты. Салыстырмалы жиілік неше пайыз?`, `Из ${n} учеников ${k} участвовали в олимпиаде. Какова относительная частота в процентах?`, `${k} out of ${n} students took part in an olympiad. What is the relative frequency as a percentage?`), fill: [p], e: T(`${k} : ${n} · 100% = ${p}%.`, `${k} : ${n} · 100% = ${p}%.`, `${k} ÷ ${n} × 100% = ${p}%.`) };
  });

  // ===================================================================== GRADE 9
  gen('m9-quadfunc', 'medium', 'application', 5, (r) => {
    const h = ri(r, -5, 5), k = ri(r, -9, 9), a = pick(r, [1, -1, 2, -2]); const b = -2 * a * h, c = a * h * h + k;
    return { q: T(`y = ${a === 1 ? '' : a === -1 ? '−' : a}x² ${b ? sgn(b) + 'x' : ''} ${c ? sgn(c) : ''} параболасының төбесінің абсциссасын тап.`.replace(/\s+/g, ' '), `Найдите абсциссу вершины параболы y = ${a === 1 ? '' : a === -1 ? '−' : a}x² ${b ? sgn(b) + 'x' : ''} ${c ? sgn(c) : ''}.`.replace(/\s+/g, ' '), `Find the x-coordinate of the vertex of y = ${a === 1 ? '' : a === -1 ? '−' : a}x² ${b ? sgn(b) + 'x' : ''} ${c ? sgn(c) : ''}.`.replace(/\s+/g, ' ')), fill: neg(h), e: T(`x₀ = −b / (2a) = ${-b} / ${2 * a} = ${h}.`, `x₀ = −b / (2a) = ${-b} / ${2 * a} = ${h}.`, `x₀ = −b / (2a) = ${-b} / ${2 * a} = ${h}.`) };
  });
  gen('m9-quadfunc', 'easy', 'understanding', 5, (r) => {
    const a = ri(r, -5, 5), b = ri(r, -6, 6), c = ri(r, -6, 6); if (!a) return null;
    return { q: T(`y = ${a}x² ${sgn(b)}x ${sgn(c)} параболасының тармақтары қайда бағытталған?`, `Куда направлены ветви параболы y = ${a}x² ${sgn(b)}x ${sgn(c)}?`, `Which way do the branches of y = ${a}x² ${sgn(b)}x ${sgn(c)} open?`), o: a > 0 ? [T('жоғары', 'вверх', 'upwards'), T('төмен', 'вниз', 'downwards'), T('оңға', 'вправо', 'to the right')] : [T('төмен', 'вниз', 'downwards'), T('жоғары', 'вверх', 'upwards'), T('оңға', 'вправо', 'to the right')], e: T(`a = ${a} ${a > 0 ? '> 0 → жоғары' : '< 0 → төмен'}.`, `a = ${a} ${a > 0 ? '> 0 → вверх' : '< 0 → вниз'}.`, `a = ${a} is ${a > 0 ? 'positive → up' : 'negative → down'}.`) };
  });
  gen('m9-quadfunc', 'medium', 'application', 5, (r) => {
    const x1 = ri(r, -6, 6), x2 = ri(r, -6, 6); if (x1 === x2) return null; const b = -(x1 + x2), c = x1 * x2;
    return { q: T(`y = x² ${b ? sgn(b) + 'x' : ''} ${c ? sgn(c) : ''} параболасы Ox осін неше нүктеде қияды және олардың қосындысы қандай?`.replace(/\s+/g, ' '), `y = x² ${b ? sgn(b) + 'x' : ''} ${c ? sgn(c) : ''}: найдите сумму абсцисс точек пересечения с осью Ox.`.replace(/\s+/g, ' '), `y = x² ${b ? sgn(b) + 'x' : ''} ${c ? sgn(c) : ''}: find the sum of the x-intercepts.`.replace(/\s+/g, ' ')), fill: neg(x1 + x2), e: T(`Нөлдері ${x1} және ${x2}; қосындысы ${x1 + x2}.`, `Нули ${x1} и ${x2}; сумма ${x1 + x2}.`, `The zeros are ${x1} and ${x2}; their sum is ${x1 + x2}.`) };
  });

  gen('m9-quadeq', 'medium', 'application', 5, (r) => {
    const a = ri(r, 1, 9);
    return { q: T(`Теңсіздікті шеш: x² < ${a * a}`, `Решите неравенство: x² < ${a * a}`, `Solve: x² < ${a * a}`), o: [`(−${a}; ${a})`, `(${a}; +∞)`, `(−∞; −${a}) ∪ (${a}; +∞)`, `(−∞; ${a})`], e: T(`x² < ${a * a} ⇔ |x| < ${a} ⇔ −${a} < x < ${a}.`, `x² < ${a * a} ⇔ |x| < ${a} ⇔ −${a} < x < ${a}.`, `x² < ${a * a} ⇔ |x| < ${a} ⇔ −${a} < x < ${a}.`) };
  });
  gen('m9-quadeq', 'hard', 'application', 5, (r) => {
    const t1 = pick(r, [1, 4, 9, 16]), t2 = pick(r, [4, 9, 16, 25]); if (t1 === t2) return null;
    return { q: T(`x⁴ − ${t1 + t2}x² + ${t1 * t2} = 0 теңдеуінің неше нақты түбірі бар?`, `Сколько действительных корней у уравнения x⁴ − ${t1 + t2}x² + ${t1 * t2} = 0?`, `How many real roots does x⁴ − ${t1 + t2}x² + ${t1 * t2} = 0 have?`), fill: [4], e: T(`t = x²: t² − ${t1 + t2}t + ${t1 * t2} = 0 → t = ${t1}, ${t2} (екеуі де оң) → x = ±${Math.sqrt(t1)}, ±${Math.sqrt(t2)}: 4 түбір.`, `t = x²: t = ${t1}, ${t2} (оба положительны) → x = ±${Math.sqrt(t1)}, ±${Math.sqrt(t2)}: 4 корня.`, `Let t = x²: t = ${t1}, ${t2} (both positive) → x = ±${Math.sqrt(t1)}, ±${Math.sqrt(t2)}: 4 roots.`) };
  });
  gen('m9-quadeq', 'medium', 'understanding', 5, (r) => {
    const x1 = ri(r, 1, 7), x2 = ri(r, -7, -1);
    return { q: T(`(x − ${x1})(x + ${-x2}) ≤ 0 теңсіздігінің шешімі?`, `Решите неравенство (x − ${x1})(x + ${-x2}) ≤ 0.`, `Solve (x − ${x1})(x + ${-x2}) ≤ 0.`), o: [`[${x2}; ${x1}]`, `(${x2}; ${x1})`, `(−∞; ${x2}] ∪ [${x1}; +∞)`, `[${-x1}; ${-x2}]`], e: T(`Парабола жоғары бағытталған, түбірлері ${x2} және ${x1}; түбірлер арасында ≤ 0: [${x2}; ${x1}].`, `Ветви вверх, корни ${x2} и ${x1}; между корнями ≤ 0: [${x2}; ${x1}].`, `Opens upwards with roots ${x2} and ${x1}; it is ≤ 0 between them: [${x2}; ${x1}].`) };
  });

  gen('m9-seq', 'easy', 'application', 5, (r) => {
    const a = ri(r, 1, 5), b = ri(r, -6, 6), n = ri(r, 3, 12);
    return { q: T(`aₙ = ${a}n ${sgn(b)} тізбегінің ${n}-ші мүшесін тап.`, `Найдите ${n}-й член последовательности aₙ = ${a}n ${sgn(b)}.`, `Find term ${n} of aₙ = ${a}n ${sgn(b)}.`), fill: neg(a * n + b), e: T(`a${n} = ${a}·${n} ${sgn(b)} = ${a * n + b}.`, `a${n} = ${a}·${n} ${sgn(b)} = ${a * n + b}.`, `a${n} = ${a} × ${n} ${sgn(b)} = ${a * n + b}.`) };
  });
  gen('m9-seq', 'medium', 'understanding', 5, (r) => {
    const n = ri(r, 2, 6);
    return { q: T(`aₙ = n² + 1 тізбегінің ${n}-ші мүшесі неге тең?`, `Найдите ${n}-й член последовательности aₙ = n² + 1.`, `Find term ${n} of aₙ = n² + 1.`), o: opts(n * n + 1, [2 * n + 1, n * n, (n + 1) ** 2], r), e: T(`${n}² + 1 = ${n * n + 1}.`, `${n}² + 1 = ${n * n + 1}.`, `${n}² + 1 = ${n * n + 1}.`) };
  });
  gen('m9-seq', 'medium', 'logic', 5, (r) => {
    const a1 = ri(r, 1, 5), k = ri(r, 2, 3), c = ri(r, -3, 3); const s = [a1]; for (let i = 0; i < 4; i++) s.push(s[s.length - 1] * k + c);
    return { q: T(`a₁ = ${a1}, aₙ₊₁ = ${k}aₙ ${sgn(c)}. a₄ неге тең?`, `a₁ = ${a1}, aₙ₊₁ = ${k}aₙ ${sgn(c)}. Найдите a₄.`, `a₁ = ${a1} and aₙ₊₁ = ${k}aₙ ${sgn(c)}. Find a₄.`), fill: neg(s[3]), e: T(`a₂ = ${s[1]}, a₃ = ${s[2]}, a₄ = ${s[3]}.`, `a₂ = ${s[1]}, a₃ = ${s[2]}, a₄ = ${s[3]}.`, `a₂ = ${s[1]}, a₃ = ${s[2]}, a₄ = ${s[3]}.`) };
  });

  gen('m9-ap', 'easy', 'application', 5, (r) => {
    const a1 = ri(r, -10, 10), d = ri(r, -5, 6), n = ri(r, 5, 20); if (!d) return null;
    return { q: T(`Арифметикалық прогрессия: a₁ = ${a1}, d = ${d}. a${n} неге тең?`, `Арифметическая прогрессия: a₁ = ${a1}, d = ${d}. Найдите a${n}.`, `Arithmetic progression: a₁ = ${a1}, d = ${d}. Find a${n}.`), fill: neg(a1 + (n - 1) * d), e: T(`aₙ = a₁ + (n − 1)d = ${a1} + ${n - 1}·${par(d)} = ${a1 + (n - 1) * d}.`, `aₙ = a₁ + (n − 1)d = ${a1 + (n - 1) * d}.`, `aₙ = a₁ + (n − 1)d = ${a1} + ${n - 1} × ${par(d)} = ${a1 + (n - 1) * d}.`) };
  });
  gen('m9-ap', 'medium', 'application', 5, (r) => {
    const a1 = ri(r, 1, 10), d = ri(r, 1, 5), n = ri(r, 5, 15); const an = a1 + (n - 1) * d; const S = ((a1 + an) * n) / 2;
    return { q: T(`Арифметикалық прогрессия: a₁ = ${a1}, d = ${d}. Алғашқы ${n} мүшенің қосындысын тап.`, `Арифметическая прогрессия: a₁ = ${a1}, d = ${d}. Найдите сумму первых ${n} членов.`, `Arithmetic progression: a₁ = ${a1}, d = ${d}. Find the sum of the first ${n} terms.`), fill: [S], e: T(`a${n} = ${an}; Sₙ = (a₁ + aₙ)·n / 2 = (${a1} + ${an})·${n} / 2 = ${S}.`, `a${n} = ${an}; Sₙ = (${a1} + ${an})·${n} / 2 = ${S}.`, `a${n} = ${an}; Sₙ = (a₁ + aₙ)n / 2 = ${S}.`) };
  });
  gen('m9-ap', 'medium', 'understanding', 5, (r) => {
    const a = ri(r, -10, 20), d = ri(r, 1, 8);
    return { q: T(`${a}; x; ${a + 2 * d} — арифметикалық прогрессияның қатар мүшелері. x неге тең?`, `${a}; x; ${a + 2 * d} — соседние члены арифметической прогрессии. Найдите x.`, `${a}, x, ${a + 2 * d} are consecutive terms of an arithmetic progression. Find x.`), fill: neg(a + d), e: T(`Ортаңғы мүше — көршілерінің арифметикалық ортасы: (${a} + ${a + 2 * d}) : 2 = ${a + d}.`, `Средний член — среднее арифметическое соседей: (${a} + ${a + 2 * d}) : 2 = ${a + d}.`, `The middle term is the average of its neighbours: (${a} + ${a + 2 * d}) ÷ 2 = ${a + d}.`) };
  });

  gen('m9-gp', 'medium', 'application', 5, (r) => {
    const b1 = ri(r, 1, 5) * (r() < 0.3 ? -1 : 1), q = pick(r, [2, 3, -2]), n = ri(r, 3, 6);
    return { q: T(`Геометриялық прогрессия: b₁ = ${b1}, q = ${q}. b${n} неге тең?`, `Геометрическая прогрессия: b₁ = ${b1}, q = ${q}. Найдите b${n}.`, `Geometric progression: b₁ = ${b1}, q = ${q}. Find b${n}.`), fill: neg(b1 * q ** (n - 1)), e: T(`bₙ = b₁qⁿ⁻¹ = ${b1}·${par(q)}^${n - 1} = ${b1 * q ** (n - 1)}.`, `bₙ = b₁qⁿ⁻¹ = ${b1 * q ** (n - 1)}.`, `bₙ = b₁qⁿ⁻¹ = ${b1} × ${par(q)}^${n - 1} = ${b1 * q ** (n - 1)}.`) };
  });
  gen('m9-gp', 'medium', 'application', 5, (r) => {
    const b1 = ri(r, 1, 4), q = pick(r, [2, 3]), n = ri(r, 3, 6); const S = (b1 * (q ** n - 1)) / (q - 1);
    return { q: T(`b₁ = ${b1}, q = ${q} геометриялық прогрессияның алғашқы ${n} мүшесінің қосындысын тап.`, `Найдите сумму первых ${n} членов геометрической прогрессии с b₁ = ${b1}, q = ${q}.`, `Find the sum of the first ${n} terms of a geometric progression with b₁ = ${b1}, q = ${q}.`), fill: [S], e: T(`Sₙ = b₁(qⁿ − 1)/(q − 1) = ${b1}·(${q ** n} − 1)/${q - 1} = ${S}.`, `Sₙ = b₁(qⁿ − 1)/(q − 1) = ${S}.`, `Sₙ = b₁(qⁿ − 1)/(q − 1) = ${S}.`) };
  });
  gen('m9-gp', 'hard', 'understanding', 5, (r) => {
    const q = pick(r, [2, 3, 4, 5]), b1 = (q - 1) * ri(r, 1, 6) * q; const S = (b1 * q) / (q - 1);
    return { q: T(`Шексіз кемімелі геометриялық прогрессия: b₁ = ${b1}, q = 1/${q}. Қосындысын тап.`, `Бесконечно убывающая геометрическая прогрессия: b₁ = ${b1}, q = 1/${q}. Найдите её сумму.`, `An infinite decreasing geometric progression has b₁ = ${b1}, q = 1/${q}. Find its sum.`), fill: [S], e: T(`S = b₁ / (1 − q) = ${b1} / (1 − 1/${q}) = ${b1} · ${q}/${q - 1} = ${S}.`, `S = b₁ / (1 − q) = ${S}.`, `S = b₁ / (1 − q) = ${b1} ÷ (1 − 1/${q}) = ${S}.`) };
  });

  gen('m9-trig', 'easy', 'knowledge', 5, (r, i) => {
    const items = [['sin 30°', '1/2', ['√3/2', '√2/2', '1']], ['cos 60°', '1/2', ['√3/2', '0', '1']], ['sin 90°', '1', ['0', '1/2', '−1']], ['cos 0°', '1', ['0', '1/2', '√2/2']], ['tg 45°', '1', ['0', '√3', '1/2']]][i % 5];
    return { q: T(`${items[0]} неге тең?`, `Чему равен ${items[0]}?`, `What is ${items[0].replace('tg', 'tan')}?`), o: [items[1], ...items[2]], e: T(`Кесте мәні: ${items[0]} = ${items[1]}.`, `Табличное значение: ${items[0]} = ${items[1]}.`, `Standard value: ${items[0].replace('tg', 'tan')} = ${items[1]}.`) };
  });
  gen('m9-trig', 'medium', 'application', 5, (r) => {
    const [a, b, c] = pick(r, triples);
    return { q: T(`Тікбұрышты үшбұрыштың катеттері ${a} және ${b}, гипотенузасы ${c}. ${a} катетіне қарсы жатқан α бұрышының синусы?`, `Катеты прямоугольного треугольника ${a} и ${b}, гипотенуза ${c}. Найдите sin α, где α лежит против катета ${a}.`, `A right triangle has legs ${a}, ${b} and hypotenuse ${c}. Find sin α, where α is opposite the leg ${a}.`), o: [`${a}/${c}`, `${b}/${c}`, `${a}/${b}`, `${c}/${a}`], e: T(`sin α = қарсы катет / гипотенуза = ${a}/${c}.`, `sin α = противолежащий катет / гипотенуза = ${a}/${c}.`, `sin α = opposite / hypotenuse = ${a}/${c}.`) };
  });
  gen('m9-trig', 'hard', 'application', 5, (r) => {
    const a = ri(r, 2, 9), b = ri(r, 2, 9);
    return { q: T(`Үшбұрыштың екі қабырғасы ${a} және ${b}, олардың арасындағы бұрыш 60°. Үшінші қабырғаның квадраты неге тең?`, `Две стороны треугольника ${a} и ${b}, угол между ними 60°. Найдите квадрат третьей стороны.`, `Two sides of a triangle are ${a} and ${b} with a 60° angle between them. Find the square of the third side.`), fill: [a * a + b * b - a * b], e: T(`Косинустар теоремасы: c² = ${a}² + ${b}² − 2·${a}·${b}·cos 60° = ${a * a + b * b} − ${a * b} = ${a * a + b * b - a * b}.`, `Теорема косинусов: c² = ${a * a + b * b} − ${a * b} = ${a * a + b * b - a * b}.`, `Cosine rule: c² = ${a}² + ${b}² − 2·${a}·${b}·cos 60° = ${a * a + b * b - a * b}.`) };
  });

  gen('m9-sim', 'medium', 'application', 5, (r) => {
    const k = ri(r, 2, 5), p = ri(r, 10, 40);
    return { q: T(`Екі ұқсас көпбұрыштың сәйкес қабырғалары 1 : ${k} қатынасында. Кішісінің периметрі ${p}. Үлкенінің периметрі?`, `Сходственные стороны подобных многоугольников относятся как 1 : ${k}. Периметр меньшего ${p}. Найдите периметр большего.`, `Corresponding sides of similar polygons are in the ratio 1 : ${k}. The smaller perimeter is ${p}. Find the larger.`), fill: [p * k], e: T(`Периметрлер қабырғалар сияқты қатынаста: ${p} · ${k} = ${p * k}.`, `Периметры относятся как стороны: ${p * k}.`, `Perimeters scale like sides: ${p} × ${k} = ${p * k}.`) };
  });
  gen('m9-sim', 'medium', 'understanding', 5, (r) => {
    const k = ri(r, 2, 5);
    return { q: T(`Фигураның сызықтық өлшемдері ${k} есе ұлғайтылды. Ауданы неше есе өседі?`, `Линейные размеры фигуры увеличили в ${k} раза. Во сколько раз увеличится площадь?`, `A figure is enlarged by scale factor ${k}. By what factor does its area grow?`), o: opts(k * k, [k, 2 * k, k ** 3], r), e: T(`Аудан k² есе өседі: ${k}² = ${k * k}.`, `Площадь увеличивается в k² раз: ${k * k}.`, `Area grows by k²: ${k}² = ${k * k}.`) };
  });
  gen('m9-sim', 'hard', 'application', 5, (r) => {
    const a = ri(r, 2, 8), b = ri(r, 2, 8), c = ri(r, 2, 8); const k = ri(r, 2, 3);
    return { q: T(`MN ∥ AC, M ∈ AB, N ∈ BC. BM = ${a}, MA = ${a * (k - 1)}, MN = ${c}. AC неге тең?`, `MN ∥ AC, M ∈ AB, N ∈ BC. BM = ${a}, MA = ${a * (k - 1)}, MN = ${c}. Найдите AC.`, `MN ∥ AC with M on AB and N on BC. BM = ${a}, MA = ${a * (k - 1)}, MN = ${c}. Find AC.`), fill: [c * k], e: T(`△MBN ~ △ABC, k = BA/BM = ${a * k}/${a} = ${k}; AC = ${c}·${k} = ${c * k}.`, `△MBN ~ △ABC, k = ${k}; AC = ${c * k}.`, `△MBN ~ △ABC with k = BA/BM = ${k}; AC = ${c} × ${k} = ${c * k}.`) };
  });

  gen('m9-circle', 'medium', 'application', 5, (r) => {
    const R = ri(r, 2, 12), ang = pick(r, [30, 45, 60, 90, 120, 180]); const L = (R * ang) / 180;
    return { q: T(`Радиусы ${R}, центрлік бұрышы ${ang}° доғаның ұзындығы? (π арқылы)`, `Найдите длину дуги окружности радиуса ${R} с центральным углом ${ang}° (через π).`, `Find the length of an arc of radius ${R} with central angle ${ang}° (in terms of π).`), o: [`${Number.isInteger(L) ? L : fr(R * ang / gcd(R * ang, 180), 180 / gcd(R * ang, 180))}π`, `${2 * R}π`, `${R * R}π`, `${ang / 10}π`].filter((v, i, a) => a.indexOf(v) === i).length === 4 ? [`${Number.isInteger(L) ? L : fr(R * ang / gcd(R * ang, 180), 180 / gcd(R * ang, 180))}π`, `${2 * R}π`, `${R * R}π`, `${ang / 10}π`] : null, e: T(`l = πR·α/180 = π·${R}·${ang}/180.`, `l = πRα/180 = π·${R}·${ang}/180.`, `l = πRα/180 = π × ${R} × ${ang}/180.`) };
  });
  gen('m9-circle', 'medium', 'application', 5, (r) => {
    const [a, b, c] = pick(r, triples);
    return { q: T(`Катеттері ${a} және ${b} тікбұрышты үшбұрышқа сырттай сызылған шеңбердің радиусы?`, `Найдите радиус окружности, описанной около прямоугольного треугольника с катетами ${a} и ${b}.`, `Find the circumradius of a right triangle with legs ${a} and ${b}.`), o: opts(c / 2, [c, (a + b) / 2, (a + b - c) / 2], r, true), e: T(`Гипотенуза — диаметр: R = ${c} / 2 = ${dec(c / 2)[0]}.`, `Гипотенуза — диаметр: R = ${dec(c / 2)[1]}.`, `The hypotenuse is a diameter: R = ${c / 2}.`) };
  });
  gen('m9-circle', 'hard', 'application', 5, (r) => {
    const [a, b, c] = pick(r, triples); const rin = (a + b - c) / 2;
    return { q: T(`Катеттері ${a}, ${b}, гипотенузасы ${c} тікбұрышты үшбұрышқа іштей сызылған шеңбердің радиусы?`, `Найдите радиус вписанной окружности прямоугольного треугольника с катетами ${a}, ${b} и гипотенузой ${c}.`, `Find the inradius of a right triangle with legs ${a}, ${b} and hypotenuse ${c}.`), fill: [rin], e: T(`r = (a + b − c)/2 = (${a} + ${b} − ${c})/2 = ${rin}.`, `r = (a + b − c)/2 = ${rin}.`, `r = (a + b − c)/2 = ${rin}.`) };
  });

  gen('m9-prob', 'medium', 'application', 5, (r) => {
    const s = ri(r, 3, 11); let k = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) k++; const g = gcd(k, 36);
    return { q: T(`Екі ойын сүйегі лақтырылды. Түскен ұпайлар қосындысы ${s} болу ықтималдығы?`, `Бросили два игральных кубика. Какова вероятность, что сумма очков равна ${s}?`, `Two dice are thrown. What is the probability that the total is ${s}?`), o: [fr(k / g, 36 / g), fr(1, 6) === fr(k / g, 36 / g) ? fr(1, 12) : fr(1, 6), fr(1, 11), fr(k + 1, 36)], e: T(`Барлық нәтиже 36; қосындысы ${s} болатыны ${k}: ${k}/36${g > 1 ? ` = ${fr(k / g, 36 / g)}` : ''}.`, `Всего исходов 36; с суммой ${s} — ${k}: ${k}/36${g > 1 ? ` = ${fr(k / g, 36 / g)}` : ''}.`, `36 outcomes, ${k} of them total ${s}: ${k}/36${g > 1 ? ` = ${fr(k / g, 36 / g)}` : ''}.`) };
  });
  gen('m9-prob', 'medium', 'understanding', 5, (r) => {
    const p = pick(r, [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4]);
    return { q: T(`A оқиғасының ықтималдығы ${dec(p)[0]}. Оған қарама-қарсы оқиғаның ықтималдығы?`, `Вероятность события A равна ${dec(p)[1]}. Найдите вероятность противоположного события.`, `P(A) = ${p}. Find the probability of the complementary event.`), o: opts(1 - p, [p, 0.5, 1 + p], r, true), e: T(`P(Ā) = 1 − P(A) = 1 − ${dec(p)[0]} = ${dec(1 - p)[0]}.`, `P(Ā) = 1 − ${dec(p)[1]} = ${dec(1 - p)[1]}.`, `P(not A) = 1 − ${p} = ${Math.round((1 - p) * 100) / 100}.`) };
  });
  gen('m9-prob', 'hard', 'application', 5, (r) => {
    const n = ri(r, 2, 4);
    return { q: T(`Тиын ${n} рет лақтырылды. Барлық жағдайда «елтаңба» түсу ықтималдығы?`, `Монету бросили ${n} раза. Какова вероятность, что все разы выпадет «орёл»?`, `A coin is tossed ${n} times. What is the probability of heads every time?`), o: [fr(1, 2 ** n), fr(1, 2 * n), fr(1, 2), fr(n, 2 ** n)], e: T(`Тәуелсіз оқиғалар: (1/2)^${n} = 1/${2 ** n}.`, `События независимы: (1/2)^${n} = 1/${2 ** n}.`, `Independent events: (1/2)^${n} = 1/${2 ** n}.`) };
  });

  gen('m9-comb', 'medium', 'application', 5, (r) => {
    const n = ri(r, 3, 6);
    return { q: T(`${n} кітапты сөреге неше тәсілмен қоюға болады?`, `Сколькими способами можно расставить ${n} книг на полке?`, `In how many ways can ${n} books be arranged on a shelf?`), fill: [fact(n)], e: T(`Алмастырулар саны: ${n}! = ${fact(n)}.`, `Число перестановок: ${n}! = ${fact(n)}.`, `Permutations: ${n}! = ${fact(n)}.`) };
  });
  gen('m9-comb', 'medium', 'application', 5, (r) => {
    const n = ri(r, 5, 10), k = ri(r, 2, 3);
    return { q: T(`${n} оқушыдан ${k} адамнан тұратын топты неше тәсілмен таңдауға болады?`, `Сколькими способами можно выбрать группу из ${k} учеников среди ${n}?`, `In how many ways can a group of ${k} be chosen from ${n} students?`), fill: [C(n, k)], e: T(`Терулер: C(${n}, ${k}) = ${n}! / (${k}!·${n - k}!) = ${C(n, k)}.`, `Сочетания: C(${n}, ${k}) = ${C(n, k)}.`, `Combinations: C(${n}, ${k}) = ${C(n, k)}.`) };
  });
  gen('m9-comb', 'hard', 'application', 5, (r) => {
    const n = ri(r, 5, 9), k = 2;
    return { q: T(`${n} қатысушының ішінен сыныпқа староста мен оның орынбасарын неше тәсілмен сайлауға болады?`, `Сколькими способами из ${n} учеников можно выбрать старосту и его заместителя?`, `In how many ways can a class leader and a deputy be chosen from ${n} students?`), o: opts(n * (n - 1), [C(n, k), n * n, 2 * n], r), e: T(`Рет маңызды — орналастыру: ${n} · ${n - 1} = ${n * (n - 1)}.`, `Порядок важен — размещения: ${n} · ${n - 1} = ${n * (n - 1)}.`, `Order matters — arrangements: ${n} × ${n - 1} = ${n * (n - 1)}.`) };
  });

  gen('m9-olymp', 'olympiad', 'olympiad', 5, (r) => {
    const boxes = ri(r, 3, 9), extra = ri(r, 1, 3); const items = boxes * extra + 1;
    return { q: T(`${items} алманы ${boxes} қорапқа салды. Қай да бір қорапта кемінде неше алма болатыны сөзсіз?`, `${items} яблок разложили по ${boxes} коробкам. Какое наибольшее число яблок можно гарантировать хотя бы в одной коробке?`, `${items} apples are put into ${boxes} boxes. What is the largest number of apples that some box is guaranteed to contain?`), fill: [extra + 1], e: T(`Дирихле принципі: әр қорапта ${extra}-тен болса, ${boxes * extra} алма ғана сыяды; ${items}-ші алма бір қорапқа ${extra + 1}-ші болып түседі.`, `Принцип Дирихле: если в каждой коробке не больше ${extra}, поместится лишь ${boxes * extra}; значит, где-то будет ${extra + 1}.`, `Pigeonhole principle: with at most ${extra} per box only ${boxes * extra} fit, so some box has ${extra + 1}.`) };
  });
  gen('m9-olymp', 'olympiad', 'olympiad', 5, (r) => {
    const n = ri(r, 5, 30);
    return { q: T(`1-ден ${2 * n}-ге дейінгі барлық натурал сандардың қосындысы жұп па, тақ па?`, `Чётна или нечётна сумма всех натуральных чисел от 1 до ${2 * n}?`, `Is the sum of all natural numbers from 1 to ${2 * n} even or odd?`), o: n % 2 === 0 ? [T('жұп', 'чётна', 'even'), T('тақ', 'нечётна', 'odd')] : [T('тақ', 'нечётна', 'odd'), T('жұп', 'чётна', 'even')], e: T(`Тақ сандар саны ${n}; ${n % 2 ? 'тақ санның тақ саны — қосынды тақ' : 'тақ сандардың жұп саны — қосынды жұп'} (қосынды ${n * (2 * n + 1)}).`, `Нечётных слагаемых ${n}; ${n % 2 ? 'их нечётное число — сумма нечётна' : 'их чётное число — сумма чётна'} (сумма ${n * (2 * n + 1)}).`, `There are ${n} odd numbers; ${n % 2 ? 'an odd count, so the sum is odd' : 'an even count, so the sum is even'} (sum ${n * (2 * n + 1)}).`) };
  });
  gen('m9-olymp', 'olympiad', 'logic', 5, (r) => {
    const start = ri(r, 2, 9), add = ri(r, 2, 9), mult = ri(r, 2, 4); const end = (start * mult + add) * 2;
    return { q: T(`Мен бір сан ойладым, оны ${mult}-ге көбейттім, ${add} қостым, сосын 2-ге көбейттім де ${end} алдым. Қандай сан ойладым?`, `Я задумал число, умножил его на ${mult}, прибавил ${add}, затем умножил на 2 и получил ${end}. Какое число я задумал?`, `I think of a number, multiply by ${mult}, add ${add}, then double it and get ${end}. What was my number?`), fill: [start], e: T(`Соңынан бастаймыз: ${end} : 2 = ${end / 2}; ${end / 2} − ${add} = ${end / 2 - add}; ${end / 2 - add} : ${mult} = ${start}.`, `Решаем с конца: ${end} : 2 = ${end / 2}; − ${add} = ${end / 2 - add}; : ${mult} = ${start}.`, `Work backwards: ${end} ÷ 2 = ${end / 2}; − ${add} = ${end / 2 - add}; ÷ ${mult} = ${start}.`) };
  });

  // ---- top-ups for topics whose templates allow fewer distinct variants
  const lcm = (a, b) => (a * b) / gcd(a, b);
  gen('m5-div', 'medium', 'application', 5, (r) => {
    const a = ri(r, 2, 12), b = ri(r, 2, 12); if (a === b || lcm(a, b) === a * b && r() < 0.3) return null;
    return { q: T(`${a} және ${b} сандарының ең кіші ортақ еселігін (ЕКОЕ) тап.`, `Найдите наименьшее общее кратное (НОК) чисел ${a} и ${b}.`, `Find the least common multiple (LCM) of ${a} and ${b}.`), fill: [lcm(a, b)], e: T(`${a} мен ${b}-ге бөлінетін ең кіші сан — ${lcm(a, b)} (${a}·${b} : ЕҮОБ ${gcd(a, b)}).`, `Наименьшее число, делящееся на ${a} и ${b}, — ${lcm(a, b)} (${a}·${b} : НОД ${gcd(a, b)}).`, `The smallest number divisible by both is ${lcm(a, b)} (${a} × ${b} ÷ GCD ${gcd(a, b)}).`) };
  });
  gen('m5-logic', 'medium', 'logic', 2, (r) => {
    const son = ri(r, 5, 15), k = ri(r, 3, 5), yrs = ri(r, 2, 8);
    return { q: T(`Әке ұлынан ${k} есе үлкен. Ұлы ${son} жаста. ${yrs} жылдан кейін әкесі неше жаста болады?`, `Отец старше сына в ${k} раза. Сыну ${son} лет. Сколько лет будет отцу через ${yrs} лет?`, `A father is ${k} times as old as his son, who is ${son}. How old will the father be in ${yrs} years?`), fill: [son * k + yrs], e: T(`Әкесі қазір ${son * k} жаста, ${yrs} жылдан кейін ${son * k + yrs}.`, `Отцу сейчас ${son * k}, через ${yrs} лет — ${son * k + yrs}.`, `The father is ${son * k} now and will be ${son * k + yrs}.`) };
  });
  gen('m7-eq', 'medium', 'application', 5, (r) => {
    const x = ri(r, -9, 9), a = ri(r, 2, 6), b = ri(r, 2, 6); if (!x) return null; const c = (x - a) * b;
    return { q: T(`Теңдеуді шеш: ${b}(x − ${a}) = ${c}`, `Решите уравнение: ${b}(x − ${a}) = ${c}`, `Solve: ${b}(x − ${a}) = ${c}`), fill: neg(x), e: T(`x − ${a} = ${c} : ${b} = ${c / b} → x = ${x}.`, `x − ${a} = ${c / b} → x = ${x}.`, `x − ${a} = ${c} ÷ ${b} = ${c / b} → x = ${x}.`) };
  });
  gen('m9-sim', 'medium', 'application', 1, (r) => {
    const k = ri(r, 2, 4), s = ri(r, 4, 30) * k * k;
    return { q: T(`Ұқсас үшбұрыштардың аудандары ${s / (k * k)} және ${s}. Ұқсастық коэффициенті?`, `Площади подобных треугольников ${s / (k * k)} и ${s}. Найдите коэффициент подобия.`, `Similar triangles have areas ${s / (k * k)} and ${s}. Find the scale factor.`), fill: [k], e: T(`k² = ${s} : ${s / (k * k)} = ${k * k} → k = ${k}.`, `k² = ${k * k} → k = ${k}.`, `k² = ${k * k} → k = ${k}.`) };
  });
  gen('m9-prob', 'medium', 'application', 3, (r) => {
    const n = ri(r, 10, 30), k = ri(r, 1, n - 1);
    return { q: T(`Лотереяда ${n} билеттің ${k}-і ұтысты. Бір билет алынды. Ұтыссыз болу ықтималдығы?`, `В лотерее ${k} выигрышных билетов из ${n}. Какова вероятность, что купленный билет невыигрышный?`, `${k} of ${n} lottery tickets win. What is the probability that a ticket does not win?`), o: [fr((n - k) / gcd(n - k, n), n / gcd(n - k, n)), fr(k / gcd(k, n), n / gcd(k, n)), fr(n - k, k), fr(1, n)], e: T(`Ұтыссыз ${n - k}: P = ${n - k}/${n}.`, `Невыигрышных ${n - k}: P = ${n - k}/${n}.`, `${n - k} tickets lose: P = ${n - k}/${n}.`) };
  });
  gen('m9-comb', 'medium', 'application', 1, (r) => {
    const a = ri(r, 2, 5), b = ri(r, 2, 5);
    return { q: T(`Асханада ${a} түрлі сорпа және ${b} түрлі екінші тағам бар. Бір сорпа мен бір екінші тағамды неше тәсілмен таңдауға болады?`, `В столовой ${a} вида супа и ${b} вида вторых блюд. Сколькими способами можно выбрать обед из супа и второго?`, `A canteen offers ${a} soups and ${b} main courses. How many soup-plus-main lunches are possible?`), fill: [a * b], e: T(`Көбейту ережесі: ${a} · ${b} = ${a * b}.`, `Правило умножения: ${a} · ${b} = ${a * b}.`, `Multiplication rule: ${a} × ${b} = ${a * b}.`) };
  });
}
