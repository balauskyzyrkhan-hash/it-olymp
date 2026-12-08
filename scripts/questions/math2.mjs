// MATH WORLD practice bank, grades 6–9 (templates; every answer is computed).
export async function more(gen, { L, opts, dec, fr, gcd, ri, pick }) {
  const neg = (x) => [String(x), String(x).replace('-', '−')];
  const sgn = (x) => (x < 0 ? `− ${-x}` : `+ ${x}`);
  const par = (x) => (x < 0 ? `(${x})` : String(x));
  const T = (kz, ru, en) => L(kz, ru, en);

  // ===================================================================== GRADE 6
  gen('m6-int', 'easy', 'application', 5, (r) => {
    const a = ri(r, -15, 15), b = ri(r, -15, 15); if (!a || !b || a > 0 && b > 0) return null; const ans = a + b;
    return { q: T(`Есепте: ${a} + ${par(b)}`, `Вычислите: ${a} + ${par(b)}`, `Calculate: ${a} + ${par(b)}`), o: opts(ans, [a - b, -ans, Math.abs(a) + Math.abs(b)], r), e: T(`Таңбалары ${a * b > 0 ? 'бірдей — модульдерін қосып, ортақ таңбаны қоямыз' : 'әртүрлі — модульдері үлкенінен кішісін азайтып, үлкенінің таңбасын қоямыз'}: ${ans}.`, `Знаки ${a * b > 0 ? 'одинаковые — складываем модули и ставим общий знак' : 'разные — из большего модуля вычитаем меньший и ставим знак большего'}: ${ans}.`, `${a * b > 0 ? 'Same signs: add the sizes and keep the sign' : 'Different signs: subtract the sizes and take the sign of the larger'}: ${ans}.`) };
  });
  gen('m6-int', 'easy', 'knowledge', 5, (r) => {
    const a = ri(r, -30, 30); if (!a) return null;
    return { q: T(`|${a}| неге тең?`, `Чему равен модуль |${a}|?`, `What is |${a}|?`), o: opts(Math.abs(a), [-Math.abs(a), a * a, 0], r), e: T(`Модуль — нүктеден 0-ге дейінгі қашықтық, ол теріс болмайды: |${a}| = ${Math.abs(a)}.`, `Модуль — расстояние от точки до 0, он не бывает отрицательным: |${a}| = ${Math.abs(a)}.`, `Absolute value is the distance from 0, never negative: |${a}| = ${Math.abs(a)}.`) };
  });
  gen('m6-int', 'medium', 'application', 5, (r) => {
    const a = ri(r, -9, 9), b = ri(r, -9, 9); if (!a || !b || a > 0 && b > 0) return null; const ans = a * b;
    return { q: T(`Есепте: ${par(a)} · ${par(b)}`, `Вычислите: ${par(a)} · ${par(b)}`, `Calculate: ${par(a)} × ${par(b)}`), fill: neg(ans), e: T(`Таңбалары ${ans > 0 ? 'бірдей → нәтиже оң' : 'әртүрлі → нәтиже теріс'}: ${ans}.`, `Знаки ${ans > 0 ? 'одинаковые → результат положительный' : 'разные → результат отрицательный'}: ${ans}.`, `${ans > 0 ? 'Same signs → positive' : 'Different signs → negative'}: ${ans}.`) };
  });

  gen('m6-rational', 'easy', 'understanding', 5, (r) => {
    const xs = [ri(r, -9, 9), ri(r, -9, 9) + 0.5, -ri(r, 1, 9) / 2, ri(r, -5, 5)]; if (new Set(xs).size < 4) return null; const m = Math.min(...xs);
    return { q: T(`Ең кіші санды таңда: ${xs.map((x) => dec(x)[0]).join('; ')}`, `Выберите наименьшее число: ${xs.map((x) => dec(x)[1]).join('; ')}`, `Choose the smallest number: ${xs.map((x) => dec(x)[2]).join('; ')}`), o: [dec(m), ...xs.filter((x) => x !== m).map(dec)], e: T(`Координаталық түзуде ең сол жақта тұрған сан ең кіші: ${dec(m)[0]}.`, `На координатной прямой наименьшее число лежит левее всех: ${dec(m)[1]}.`, `On the number line the smallest number is furthest left: ${dec(m)[2]}.`) };
  });
  gen('m6-rational', 'medium', 'application', 5, (r) => {
    const a = ri(r, -20, 20) / 2, b = ri(r, -20, 20) / 2; if (!a || !b) return null; const ans = a - b;
    return { q: T(`Есепте: ${dec(a)[0]} − ${par(dec(b)[0])}`, `Вычислите: ${dec(a)[1]} − ${par(dec(b)[1])}`, `Calculate: ${dec(a)[2]} − ${par(dec(b)[2])}`), o: opts(ans, [a + b, b - a, -a - b], r, true), e: T(`Азайту — қарама-қарсы санды қосу: ${dec(a)[0]} + ${par(dec(-b)[0])} = ${dec(ans)[0]}.`, `Вычитание — это сложение с противоположным числом: ${dec(a)[1]} + ${par(dec(-b)[1])} = ${dec(ans)[1]}.`, `Subtracting is adding the opposite: ${dec(a)[2]} + ${par(dec(-b)[2])} = ${dec(ans)[2]}.`) };
  });
  gen('m6-rational', 'easy', 'knowledge', 5, (r) => {
    const a = ri(r, -40, 40); if (!a) return null;
    return { q: T(`${a} санына қарама-қарсы сан қандай?`, `Какое число противоположно числу ${a}?`, `What is the opposite of ${a}?`), o: opts(-a, [a, a === 1 ? 2 : 1 / a, 0], r), e: T(`Қарама-қарсы сандар 0-ден бірдей қашықтықта, бірақ әртүрлі жақта жатады: ${-a}.`, `Противоположные числа находятся на одинаковом расстоянии от 0 по разные стороны: ${-a}.`, `Opposite numbers are the same distance from 0 on different sides: ${-a}.`) };
  });

  gen('m6-fracops', 'medium', 'application', 5, (r) => {
    const b = ri(r, 2, 8), d = ri(r, 2, 8), a = ri(r, 1, b - 1), c = ri(r, 1, d - 1); if (b === d) return null;
    const n = a * d + c * b, m = b * d, g = gcd(n, m);
    return { q: T(`Есепте: ${fr(a, b)} + ${fr(c, d)}`, `Вычислите: ${fr(a, b)} + ${fr(c, d)}`, `Calculate: ${fr(a, b)} + ${fr(c, d)}`), o: [fr(n / g, m / g), fr(a + c, b + d), fr(a * c, b * d), fr(n / g + 1, m / g)], e: T(`Ортақ бөлім ${m}: ${fr(a * d, m)} + ${fr(c * b, m)} = ${fr(n, m)}${g > 1 ? ` = ${fr(n / g, m / g)}` : ''}.`, `Общий знаменатель ${m}: ${fr(a * d, m)} + ${fr(c * b, m)} = ${fr(n, m)}${g > 1 ? ` = ${fr(n / g, m / g)}` : ''}.`, `Common denominator ${m}: ${fr(a * d, m)} + ${fr(c * b, m)} = ${fr(n, m)}${g > 1 ? ` = ${fr(n / g, m / g)}` : ''}.`) };
  });
  gen('m6-fracops', 'medium', 'application', 5, (r) => {
    const a = ri(r, 1, 7), b = ri(r, 2, 9), c = ri(r, 1, 7), d = ri(r, 2, 9); if (a >= b || c >= d) return null;
    const n = a * c, m = b * d, g = gcd(n, m); if (fr(n / g, m / g) === fr(a * d, b * c)) return null;
    return { q: T(`Есепте: ${fr(a, b)} · ${fr(c, d)}`, `Вычислите: ${fr(a, b)} · ${fr(c, d)}`, `Calculate: ${fr(a, b)} × ${fr(c, d)}`), o: [fr(n / g, m / g), fr(a + c, b + d), fr(a * d, b * c), fr(n / g, m / g + 1)], e: T(`Алымын алымына, бөлімін бөліміне көбейтеміз: ${fr(n, m)}${g > 1 ? ` = ${fr(n / g, m / g)}` : ''}.`, `Числитель умножаем на числитель, знаменатель на знаменатель: ${fr(n, m)}${g > 1 ? ` = ${fr(n / g, m / g)}` : ''}.`, `Multiply tops and bottoms: ${fr(n, m)}${g > 1 ? ` = ${fr(n / g, m / g)}` : ''}.`) };
  });
  gen('m6-fracops', 'hard', 'application', 5, (r) => {
    const a = ri(r, 1, 6), b = ri(r, 2, 9), c = ri(r, 1, 6), d = ri(r, 2, 9); if (a >= b || c >= d) return null;
    const n = a * d, m = b * c, g = gcd(n, m); if (fr(n / g, m / g) === fr(a * c, b * d)) return null;
    return { q: T(`Есепте: ${fr(a, b)} : ${fr(c, d)}`, `Вычислите: ${fr(a, b)} : ${fr(c, d)}`, `Calculate: ${fr(a, b)} ÷ ${fr(c, d)}`), o: [fr(n / g, m / g), fr(a * c, b * d), fr(m / g, n / g), fr(n / g + 1, m / g)].filter((v, i, arr) => arr.indexOf(v) === i).length === 4 ? [fr(n / g, m / g), fr(a * c, b * d), fr(m / g, n / g), fr(n / g + 1, m / g)] : null, e: T(`Бөлуді кері бөлшекке көбейтумен ауыстырамыз: ${fr(a, b)} · ${fr(d, c)} = ${fr(n, m)}${g > 1 ? ` = ${fr(n / g, m / g)}` : ''}.`, `Деление заменяем умножением на обратную дробь: ${fr(a, b)} · ${fr(d, c)} = ${fr(n, m)}${g > 1 ? ` = ${fr(n / g, m / g)}` : ''}.`, `Multiply by the reciprocal: ${fr(a, b)} × ${fr(d, c)} = ${fr(n, m)}${g > 1 ? ` = ${fr(n / g, m / g)}` : ''}.`) };
  });

  gen('m6-ratio', 'easy', 'application', 5, (r) => {
    const a = ri(r, 2, 9), b = ri(r, 2, 9), k = ri(r, 2, 9); if (a === b) return null; const x = b * k;
    return { q: T(`Пропорциядан x-ті тап: ${a} : ${b} = ${a * k} : x`, `Найдите x из пропорции: ${a} : ${b} = ${a * k} : x`, `Solve the proportion for x: ${a} : ${b} = ${a * k} : x`), fill: [x], e: T(`Шеткі мүшелер көбейтіндісі ортаңғылардың көбейтіндісіне тең: ${a}·x = ${b}·${a * k} → x = ${x}.`, `Произведение крайних членов равно произведению средних: ${a}·x = ${b}·${a * k} → x = ${x}.`, `Cross-multiply: ${a}x = ${b} × ${a * k} → x = ${x}.`) };
  });
  gen('m6-ratio', 'medium', 'application', 5, (r) => {
    const a = ri(r, 1, 5), b = ri(r, 1, 5), k = ri(r, 3, 12); if (a === b) return null; const total = (a + b) * k;
    return { q: T(`${total} кәмпитті екі балаға ${a} : ${b} қатынасында бөлді. Бірінші бала неше кәмпит алды?`, `${total} конфет разделили между двумя детьми в отношении ${a} : ${b}. Сколько получил первый?`, `${total} sweets are shared between two children in the ratio ${a} : ${b}. How many does the first child get?`), o: opts(a * k, [b * k, total / 2, total - a], r), e: T(`Бөлік саны ${a} + ${b} = ${a + b}, бір бөлік ${total} : ${a + b} = ${k}. Бірінші: ${a} · ${k} = ${a * k}.`, `Частей ${a} + ${b} = ${a + b}, одна часть ${total} : ${a + b} = ${k}. Первому: ${a} · ${k} = ${a * k}.`, `${a + b} parts in all, one part = ${total} ÷ ${a + b} = ${k}. First child: ${a} × ${k} = ${a * k}.`) };
  });
  gen('m6-ratio', 'medium', 'understanding', 5, (r) => {
    const w = ri(r, 2, 6), d = ri(r, 2, 6), dd = d * ri(r, 2, 3); const ans = (w * d) / dd; if (!Number.isInteger(ans) || ans === w) return null;
    return { q: T(`${w} жұмысшы жұмысты ${d} күнде бітіреді. Сондай жұмысты ${dd} күнде неше жұмысшы бітіреді?`, `${w} рабочих выполняют работу за ${d} дней. Сколько рабочих выполнят её за ${dd} дней?`, `${w} workers finish a job in ${d} days. How many workers would finish it in ${dd} days?`), o: opts(ans, [(w * dd) / d, w, w + dd - d], r), e: T(`Кері пропорционалдық: жұмыс көлемі ${w} · ${d} = ${w * d} «адам-күн». ${w * d} : ${dd} = ${ans}.`, `Обратная пропорциональность: объём работы ${w} · ${d} = ${w * d} «человеко-дней». ${w * d} : ${dd} = ${ans}.`, `Inverse proportion: the job is ${w} × ${d} = ${w * d} worker-days. ${w * d} ÷ ${dd} = ${ans}.`) };
  });

  gen('m6-pct', 'medium', 'application', 5, (r) => {
    const p = pick(r, [10, 20, 25, 40, 50]), part = ri(r, 2, 30) * (100 / gcd(100, p)) * p / 100; const whole = (part * 100) / p; if (!Number.isInteger(whole) || !Number.isInteger(part)) return null;
    return { q: T(`Санның ${p}%-ы ${part}-ге тең. Санды тап.`, `${p}% числа равны ${part}. Найдите число.`, `${p}% of a number is ${part}. Find the number.`), o: opts(whole, [(part * p) / 100, part + p, part * p], r), e: T(`${part} : ${p} · 100 = ${whole}.`, `${part} : ${p} · 100 = ${whole}.`, `${part} ÷ ${p} × 100 = ${whole}.`) };
  });
  gen('m6-pct', 'medium', 'understanding', 5, (r) => {
    const old = pick(r, [200, 400, 500, 800, 1000, 1200]), p = pick(r, [10, 15, 20, 25, 50]); const nw = old + (old * p) / 100;
    return { q: T(`Баға ${old} теңгеден ${nw} теңгеге көтерілді. Баға неше пайызға өсті?`, `Цена выросла с ${old} до ${nw} тенге. На сколько процентов?`, `A price rose from ${old} to ${nw} tenge. By what percentage?`), o: opts(p, [nw - old, Math.round(((nw - old) / nw) * 100), p * 2], r), e: T(`Өсім ${nw - old}; ${nw - old} : ${old} · 100% = ${p}%.`, `Прирост ${nw - old}; ${nw - old} : ${old} · 100% = ${p}%.`, `Increase ${nw - old}; ${nw - old} ÷ ${old} × 100% = ${p}%.`) };
  });
  gen('m6-pct', 'hard', 'logic', 5, (r) => {
    const p = pick(r, [10, 20, 25, 50]); const ans = (1 + p / 100) * (1 - p / 100); const change = Math.round((1 - ans) * 10000) / 100;
    const start = pick(r, [1000, 2000, 4000]);
    return { q: T(`Тауардың бағасы ${start} теңге. Алдымен ${p}%-ға қымбаттап, кейін ${p}%-ға арзандады. Соңғы бағасы қанша?`, `Товар стоил ${start} тенге. Сначала цену подняли на ${p}%, потом снизили на ${p}%. Какой стала цена?`, `An item cost ${start} tenge. Its price rose by ${p}% and then fell by ${p}%. What is the final price?`), o: opts(start * ans, [start, start * (1 + p / 100), start * (1 - p / 100)], r, true), e: T(`${start} · ${dec(1 + p / 100)[0]} · ${dec(1 - p / 100)[0]} = ${dec(start * ans)[0]}. Пайыздар әртүрлі санға есептеледі, сондықтан баға ${change}%-ға төмендеді.`, `${start} · ${dec(1 + p / 100)[1]} · ${dec(1 - p / 100)[1]} = ${dec(start * ans)[1]}. Проценты берутся от разных чисел, поэтому цена упала на ${change}%.`, `${start} × ${1 + p / 100} × ${1 - p / 100} = ${start * ans}. The percentages apply to different amounts, so the price fell by ${change}%.`) };
  });

  gen('m6-expr', 'easy', 'application', 5, (r) => {
    const a = ri(r, 2, 9), b = ri(r, 1, 20), x = ri(r, 1, 10); const ans = a * x + b;
    return { q: T(`x = ${x} болғанда ${a}x + ${b} өрнегінің мәнін тап.`, `Найдите значение ${a}x + ${b} при x = ${x}.`, `Evaluate ${a}x + ${b} when x = ${x}.`), fill: [ans], e: T(`${a} · ${x} + ${b} = ${a * x} + ${b} = ${ans}.`, `${a} · ${x} + ${b} = ${a * x} + ${b} = ${ans}.`, `${a} × ${x} + ${b} = ${a * x} + ${b} = ${ans}.`) };
  });
  gen('m6-expr', 'medium', 'understanding', 5, (r) => {
    const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 1, 9); const s = a + b;
    return { q: T(`Ұқсас мүшелерді біріктір: ${a}a + ${c} + ${b}a`, `Приведите подобные слагаемые: ${a}a + ${c} + ${b}a`, `Combine like terms: ${a}a + ${c} + ${b}a`), o: [`${s}a + ${c}`, `${s + c}a`, `${a * b}a + ${c}`, `${s}a² + ${c}`], e: T(`${a}a + ${b}a = ${s}a; ${c} — бос мүше: ${s}a + ${c}.`, `${a}a + ${b}a = ${s}a; ${c} остаётся: ${s}a + ${c}.`, `${a}a + ${b}a = ${s}a and ${c} stays: ${s}a + ${c}.`) };
  });
  gen('m6-expr', 'medium', 'application', 5, (r) => {
    const k = ri(r, 2, 9), a = ri(r, 2, 9), b = ri(r, 1, 9);
    return { q: T(`Жақшаны аш: ${k}(${a}x − ${b})`, `Раскройте скобки: ${k}(${a}x − ${b})`, `Expand: ${k}(${a}x − ${b})`), o: [`${k * a}x − ${k * b}`, `${k * a}x − ${b}`, `${k + a}x − ${k + b}`, `${k * a}x + ${k * b}`], e: T(`Жақша алдындағы көбейткішті әр мүшеге көбейтеміз: ${k}·${a}x − ${k}·${b} = ${k * a}x − ${k * b}.`, `Умножаем множитель на каждое слагаемое: ${k}·${a}x − ${k}·${b} = ${k * a}x − ${k * b}.`, `Multiply each term by ${k}: ${k * a}x − ${k * b}.`) };
  });

  gen('m6-eq', 'easy', 'application', 5, (r) => {
    const a = ri(r, 2, 9), x = ri(r, -6, 12), b = ri(r, -15, 15); if (!b) return null; const c = a * x + b;
    return { q: T(`Теңдеуді шеш: ${a}x ${sgn(b)} = ${c}`, `Решите уравнение: ${a}x ${sgn(b)} = ${c}`, `Solve: ${a}x ${sgn(b)} = ${c}`), fill: neg(x), e: T(`${a}x = ${c} ${sgn(-b)} = ${c - b}; x = ${c - b} : ${a} = ${x}.`, `${a}x = ${c} ${sgn(-b)} = ${c - b}; x = ${c - b} : ${a} = ${x}.`, `${a}x = ${c - b}, so x = ${c - b} ÷ ${a} = ${x}.`) };
  });
  gen('m6-eq', 'medium', 'application', 5, (r) => {
    const x = ri(r, 1, 12), a = ri(r, 3, 9), c = ri(r, 1, a - 1), b = ri(r, 1, 20); const d = (a - c) * x + b;
    return { q: T(`Теңдеуді шеш: ${a}x + ${b} = ${c}x + ${d}`, `Решите уравнение: ${a}x + ${b} = ${c}x + ${d}`, `Solve: ${a}x + ${b} = ${c}x + ${d}`), fill: [x], e: T(`x-ті сол жаққа, сандарды оң жаққа: ${a - c}x = ${d - b}; x = ${x}.`, `Переносим x влево, числа вправо: ${a - c}x = ${d - b}; x = ${x}.`, `Move x-terms left and numbers right: ${a - c}x = ${d - b}; x = ${x}.`) };
  });
  gen('m6-eq', 'medium', 'logic', 5, (r) => {
    const x = ri(r, 5, 40), k = ri(r, 2, 4), add = ri(r, 3, 20); const total = x + k * x + add;
    return { q: T(`Сөреде x кітап, екінші сөреде одан ${k} есе көп, үшінші сөреде ${add} кітап бар. Барлығы ${total} кітап. x неге тең?`, `На полке x книг, на второй в ${k} раза больше, на третьей ${add}. Всего ${total} книг. Найдите x.`, `One shelf has x books, the second has ${k} times as many and the third has ${add}. There are ${total} books in all. Find x.`), fill: [x], e: T(`x + ${k}x + ${add} = ${total} → ${k + 1}x = ${total - add} → x = ${x}.`, `x + ${k}x + ${add} = ${total} → ${k + 1}x = ${total - add} → x = ${x}.`, `x + ${k}x + ${add} = ${total} → ${k + 1}x = ${total - add} → x = ${x}.`) };
  });

  gen('m6-coord', 'easy', 'knowledge', 5, (r) => {
    const x = ri(r, -9, 9), y = ri(r, -9, 9); if (!x || !y) return null; const q = x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3);
    const nm = ['I', 'II', 'III', 'IV'];
    return { q: T(`A(${x}; ${y}) нүктесі қай ширекте жатыр?`, `В какой четверти лежит точка A(${x}; ${y})?`, `Which quadrant contains A(${x}; ${y})?`), o: [nm[q - 1], ...nm.filter((_, i) => i !== q - 1)], e: T(`x ${x > 0 ? '> 0' : '< 0'}, y ${y > 0 ? '> 0' : '< 0'} → ${nm[q - 1]} ширек.`, `x ${x > 0 ? '> 0' : '< 0'}, y ${y > 0 ? '> 0' : '< 0'} → ${nm[q - 1]} четверть.`, `x ${x > 0 ? '> 0' : '< 0'}, y ${y > 0 ? '> 0' : '< 0'} → quadrant ${nm[q - 1]}.`) };
  });
  gen('m6-coord', 'easy', 'understanding', 5, (r) => {
    const x = ri(r, -9, 9), y = ri(r, -9, 9); if (!x || !y) return null;
    return { q: T(`A(${x}; ${y}) нүктесінің абсцисса осіне (Ox) қатысты симметриялы нүктесі қандай?`, `Какая точка симметрична A(${x}; ${y}) относительно оси абсцисс (Ox)?`, `Which point is the reflection of A(${x}; ${y}) in the x-axis?`), o: [`(${x}; ${-y})`, `(${-x}; ${y})`, `(${-x}; ${-y})`, `(${y}; ${x})`], e: T(`Ox осіне қатысты симметрияда x өзгермейді, y таңбасы өзгереді: (${x}; ${-y}).`, `При симметрии относительно Ox x не меняется, у y меняется знак: (${x}; ${-y}).`, `Reflecting in the x-axis keeps x and changes the sign of y: (${x}; ${-y}).`) };
  });
  gen('m6-coord', 'medium', 'application', 5, (r) => {
    const x1 = ri(r, -8, 8), y = ri(r, -8, 8), x2 = ri(r, -8, 8); if (x1 === x2) return null;
    return { q: T(`A(${x1}; ${y}) және B(${x2}; ${y}) нүктелерінің арақашықтығы неге тең?`, `Найдите расстояние между точками A(${x1}; ${y}) и B(${x2}; ${y}).`, `Find the distance between A(${x1}; ${y}) and B(${x2}; ${y}).`), fill: [Math.abs(x1 - x2)], e: T(`y бірдей, сондықтан қашықтық = |${x1} − ${par(x2)}| = ${Math.abs(x1 - x2)}.`, `y одинаковы, расстояние = |${x1} − ${par(x2)}| = ${Math.abs(x1 - x2)}.`, `Same y, so the distance is |${x1} − ${par(x2)}| = ${Math.abs(x1 - x2)}.`) };
  });

  gen('m6-geom', 'medium', 'application', 5, (r) => {
    const rr = ri(r, 2, 15);
    return { q: T(`Радиусы ${rr} см шеңбердің ұзындығы қандай? (жауап π арқылы)`, `Найдите длину окружности радиуса ${rr} см (ответ через π).`, `Find the circumference of a circle of radius ${rr} cm (in terms of π).`), o: [`${2 * rr}π`, `${rr * rr}π`, `${rr}π`, `${4 * rr}π`], e: T(`C = 2πr = 2 · π · ${rr} = ${2 * rr}π см.`, `C = 2πr = 2 · π · ${rr} = ${2 * rr}π см.`, `C = 2πr = 2 × π × ${rr} = ${2 * rr}π cm.`) };
  });
  gen('m6-geom', 'medium', 'application', 5, (r) => {
    const rr = ri(r, 2, 12);
    return { q: T(`Радиусы ${rr} см дөңгелектің ауданы қандай? (жауап π арқылы)`, `Найдите площадь круга радиуса ${rr} см (ответ через π).`, `Find the area of a circle of radius ${rr} cm (in terms of π).`), o: [`${rr * rr}π`, `${2 * rr}π`, `${4 * rr * rr}π`, `${rr * rr * 2}π`], e: T(`S = πr² = π · ${rr}² = ${rr * rr}π см².`, `S = πr² = π · ${rr}² = ${rr * rr}π см².`, `A = πr² = π × ${rr}² = ${rr * rr}π cm².`) };
  });
  gen('m6-geom', 'easy', 'knowledge', 5, (r) => {
    const d = 2 * ri(r, 2, 25);
    return { q: T(`Шеңбердің диаметрі ${d} см. Радиусы неге тең?`, `Диаметр окружности ${d} см. Найдите радиус.`, `A circle has diameter ${d} cm. Find its radius.`), fill: [d / 2], e: T(`Радиус диаметрдің жартысы: ${d} : 2 = ${d / 2} см.`, `Радиус — половина диаметра: ${d} : 2 = ${d / 2} см.`, `The radius is half the diameter: ${d} ÷ 2 = ${d / 2} cm.`) };
  });

  gen('m6-stat', 'easy', 'knowledge', 5, (r) => {
    const base = Array.from({ length: 4 }, () => ri(r, 1, 9)); const m = base[0]; const xs = [...base, m, ri(r, 1, 9)];
    const cnt = (v) => xs.filter((x) => x === v).length; const best = Math.max(...xs.map(cnt)); const modes = [...new Set(xs.filter((x) => cnt(x) === best))]; if (modes.length !== 1) return null;
    const others = [...new Set(xs.filter((x) => x !== modes[0]))]; if (others.length < 3) return null;
    return { q: T(`${xs.join(', ')} қатарының модасын тап.`, `Найдите моду ряда ${xs.join(', ')}.`, `Find the mode of ${xs.join(', ')}.`), o: [String(modes[0]), ...others.slice(0, 3).map(String)], e: T(`Мода — жиі кездесетін сан: ${modes[0]} (${best} рет).`, `Мода — самое частое значение: ${modes[0]} (${best} раза).`, `The mode is the most frequent value: ${modes[0]} (${best} times).`) };
  });
  gen('m6-stat', 'medium', 'application', 5, (r) => {
    const xs = Array.from({ length: 5 }, () => ri(r, 1, 40)); const s = [...xs].sort((a, b) => a - b); if (new Set(xs).size < 5) return null;
    return { q: T(`${xs.join(', ')} қатарының медианасын тап.`, `Найдите медиану ряда ${xs.join(', ')}.`, `Find the median of ${xs.join(', ')}.`), o: opts(s[2], [xs[2], Math.round(xs.reduce((a, b) => a + b, 0) / 5), s[4] - s[0]], r), e: T(`Өсу ретімен: ${s.join(', ')}. Ортасындағы сан — ${s[2]}.`, `По возрастанию: ${s.join(', ')}. В середине — ${s[2]}.`, `In order: ${s.join(', ')}. The middle value is ${s[2]}.`) };
  });
  gen('m6-stat', 'medium', 'understanding', 5, (r) => {
    const parts = [ri(r, 2, 6), ri(r, 2, 6), ri(r, 2, 6)]; const tot = parts.reduce((a, b) => a + b, 0); const k = 0; const deg = (parts[k] * 360) / tot; if (!Number.isInteger(deg)) return null;
    return { q: T(`Сыныпта ${tot} оқушы: ${parts[0]} — футбол, ${parts[1]} — шахмат, ${parts[2]} — жүзу. Дөңгелек диаграммада «футбол» секторының бұрышы неше градус?`, `В классе ${tot} учеников: ${parts[0]} — футбол, ${parts[1]} — шахматы, ${parts[2]} — плавание. Какой угол у сектора «футбол» на круговой диаграмме?`, `A class of ${tot}: ${parts[0]} football, ${parts[1]} chess, ${parts[2]} swimming. What angle does the football sector have in a pie chart?`), o: opts(deg, [parts[0] * 10, Math.round((parts[0] / tot) * 100), 360 / 3], r), e: T(`${parts[0]} : ${tot} · 360° = ${deg}°.`, `${parts[0]} : ${tot} · 360° = ${deg}°.`, `${parts[0]} ÷ ${tot} × 360° = ${deg}°.`) };
  });

  gen('m6-prob', 'easy', 'understanding', 5, (r) => {
    const red = ri(r, 1, 9), blue = ri(r, 1, 9); const t = red + blue, g = gcd(red, t);
    return { q: T(`Қапта ${red} қызыл және ${blue} көк шар бар. Кездейсоқ алынған шардың қызыл болу ықтималдығы қандай?`, `В мешке ${red} красных и ${blue} синих шаров. Какова вероятность вынуть красный?`, `A bag has ${red} red and ${blue} blue balls. What is the probability of drawing red?`), o: [fr(red / g, t / g), fr(blue, t) === fr(red / g, t / g) ? fr(red, blue + 1) : fr(blue, t), fr(red, blue), fr(1, 2) === fr(red / g, t / g) ? fr(1, 3) : fr(1, 2)].filter((v, i, a) => a.indexOf(v) === i).length === 4 ? [fr(red / g, t / g), fr(blue, t) === fr(red / g, t / g) ? fr(red, blue + 1) : fr(blue, t), fr(red, blue), fr(1, 2) === fr(red / g, t / g) ? fr(1, 3) : fr(1, 2)] : null, e: T(`P = қолайлы нәтижелер / барлық нәтижелер = ${red}/${t}${g > 1 ? ` = ${fr(red / g, t / g)}` : ''}.`, `P = благоприятные / все исходы = ${red}/${t}${g > 1 ? ` = ${fr(red / g, t / g)}` : ''}.`, `P = favourable / all outcomes = ${red}/${t}${g > 1 ? ` = ${fr(red / g, t / g)}` : ''}.`) };
  });
  gen('m6-prob', 'easy', 'knowledge', 5, (r, i) => {
    const items = [
      [T('Ойын сүйегін лақтырғанда 7 түсу ықтималдығы қандай?', 'Какова вероятность выпадения 7 на игральном кубике?', 'What is the probability of rolling a 7 on a dice?'), '0', ['1/6', '1', '7/6'], T('Мұндай нәтиже жоқ — мүмкін емес оқиға, P = 0.', 'Такого исхода нет — событие невозможное, P = 0.', 'There is no such outcome — an impossible event, P = 0.')],
      [T('Ойын сүйегін лақтырғанда 6-дан кіші немесе тең сан түсу ықтималдығы?', 'Вероятность выпадения числа не больше 6 на кубике?', 'Probability of rolling a number ≤ 6 on a dice?'), '1', ['0', '1/6', '5/6'], T('Барлық нәтиже қолайлы — ақиқат оқиға, P = 1.', 'Все исходы благоприятны — достоверное событие, P = 1.', 'Every outcome works — a certain event, P = 1.')],
      [T('Ойын сүйегін лақтырғанда жұп сан түсу ықтималдығы?', 'Вероятность выпадения чётного числа на кубике?', 'Probability of rolling an even number on a dice?'), '1/2', ['1/3', '1/6', '2/3'], T('Жұп: 2, 4, 6 — 3 нәтиже 6-дан: 3/6 = 1/2.', 'Чётные: 2, 4, 6 — 3 из 6: 3/6 = 1/2.', 'Even: 2, 4, 6 — 3 out of 6: 3/6 = 1/2.')],
      [T('Тиынды лақтырғанда «елтаңба» түсу ықтималдығы?', 'Вероятность выпадения «орла» при броске монеты?', 'Probability of heads when tossing a coin?'), '1/2', ['1', '1/4', '0'], T('Екі тең мүмкін нәтиженің бірі: 1/2.', 'Один из двух равновозможных исходов: 1/2.', 'One of two equally likely outcomes: 1/2.')],
      [T('Ойын сүйегін лақтырғанда 5-тен үлкен сан түсу ықтималдығы?', 'Вероятность выпадения числа больше 5 на кубике?', 'Probability of rolling more than 5 on a dice?'), '1/6', ['5/6', '1/5', '1/2'], T('Тек 6 қолайлы: 1/6.', 'Подходит только 6: 1/6.', 'Only 6 works: 1/6.')],
    ][i % 5];
    return { q: items[0], o: [items[1], ...items[2]], e: items[3] };
  });
  gen('m6-prob', 'medium', 'application', 5, (r) => {
    const n = pick(r, [10, 20, 25, 30, 40]), k = ri(r, 1, n - 1), g = gcd(k, n);
    return { q: T(`Сыныпта ${n} оқушы, оның ${k}-і көзілдірік киеді. Кездейсоқ таңдалған оқушының көзілдірік кимеу ықтималдығы?`, `В классе ${n} учеников, ${k} из них носят очки. Какова вероятность, что случайно выбранный ученик очки не носит?`, `${k} of the ${n} students in a class wear glasses. What is the probability that a random student does not?`), o: [fr((n - k) / gcd(n - k, n), n / gcd(n - k, n)), fr(k / g, n / g), fr(k, n - k), fr(n - k, k)].filter((v, i, a) => a.indexOf(v) === i).length === 4 ? [fr((n - k) / gcd(n - k, n), n / gcd(n - k, n)), fr(k / g, n / g), fr(k, n - k), fr(n - k, k)] : null, e: T(`Көзілдіріксіз ${n - k} оқушы: P = ${n - k}/${n}.`, `Без очков ${n - k} учеников: P = ${n - k}/${n}.`, `${n - k} students have no glasses: P = ${n - k}/${n}.`) };
  });

  // ===================================================================== GRADE 7
  const cx = (k) => (k === 1 ? 'x' : k === -1 ? '−x' : `${k}x`);
  gen('m7-expr', 'medium', 'application', 5, (r) => {
    const a = ri(r, 2, 6), b = ri(r, 1, 9), c = ri(r, 2, 6), d = ri(r, 1, 9); if (a === c || a * b === c * d) return null;
    const k = a - c, m = a * b + c * d;
    return { q: T(`Ықшамда: ${a}(x + ${b}) − ${c}(x − ${d})`, `Упростите: ${a}(x + ${b}) − ${c}(x − ${d})`, `Simplify: ${a}(x + ${b}) − ${c}(x − ${d})`), o: [`${cx(k)} + ${m}`, `${cx(k)} + ${a * b - c * d}`, `${cx(a + c)} + ${m}`, `${cx(k)} − ${m}`], e: T(`${a}x + ${a * b} − ${c}x + ${c * d} = ${cx(k)} + ${m}. Минус алдындағы жақшаны ашқанда таңбалар өзгереді.`, `${a}x + ${a * b} − ${c}x + ${c * d} = ${cx(k)} + ${m}. Перед скобкой минус — знаки меняются.`, `${a}x + ${a * b} − ${c}x + ${c * d} = ${cx(k)} + ${m}. A minus before brackets changes the signs.`) };
  });
  gen('m7-expr', 'easy', 'application', 5, (r) => {
    const a = ri(r, -5, 5), b = ri(r, -5, 5); if (!a || !b) return null; const ans = a * a - 2 * b;
    return { q: T(`a = ${a}, b = ${b} болғанда a² − 2b өрнегінің мәнін тап.`, `Найдите значение a² − 2b при a = ${a}, b = ${b}.`, `Evaluate a² − 2b when a = ${a}, b = ${b}.`), fill: neg(ans), e: T(`${par(a)}² − 2·${par(b)} = ${a * a} ${sgn(-2 * b)} = ${ans}.`, `${par(a)}² − 2·${par(b)} = ${a * a} ${sgn(-2 * b)} = ${ans}.`, `${par(a)}² − 2 × ${par(b)} = ${a * a} ${sgn(-2 * b)} = ${ans}.`) };
  });
  gen('m7-expr', 'medium', 'understanding', 5, (r) => {
    const a = ri(r, 2, 9), b = ri(r, 2, 9);
    return { q: T(`Ортақ көбейткішті жақша сыртына шығар: ${a * b}x + ${a * a}y`, `Вынесите общий множитель: ${a * b}x + ${a * a}y`, `Factor out the common factor: ${a * b}x + ${a * a}y`), o: [`${a}(${b}x + ${a}y)`, `${a}(${a * b}x + ${a}y)`, `${b}(${a}x + ${a}y)`, `${a * b}(x + y)`], e: T(`Екі мүше де ${a}-ге бөлінеді: ${a}·${b}x + ${a}·${a}y = ${a}(${b}x + ${a}y).`, `Оба слагаемых делятся на ${a}: ${a}(${b}x + ${a}y).`, `Both terms are divisible by ${a}: ${a}(${b}x + ${a}y).`) };
  });

  gen('m7-eq', 'medium', 'application', 5, (r) => {
    const x = ri(r, -8, 8), a = ri(r, 2, 5), b = ri(r, 1, 9), c = ri(r, 2, 5); if (!x) return null; const rhs = a * (x + b) - c * x; const k = a - c; if (!k) return null;
    return { q: T(`Теңдеуді шеш: ${a}(x + ${b}) − ${c}x = ${rhs}`, `Решите уравнение: ${a}(x + ${b}) − ${c}x = ${rhs}`, `Solve: ${a}(x + ${b}) − ${c}x = ${rhs}`), fill: neg(x), e: T(`${a}x + ${a * b} − ${c}x = ${rhs} → ${k}x = ${rhs - a * b} → x = ${x}.`, `${a}x + ${a * b} − ${c}x = ${rhs} → ${k}x = ${rhs - a * b} → x = ${x}.`, `${a}x + ${a * b} − ${c}x = ${rhs} → ${k}x = ${rhs - a * b} → x = ${x}.`) };
  });
  gen('m7-eq', 'medium', 'understanding', 5, (r, i) => {
    const a = ri(r, 2, 9), b = ri(r, 1, 9), kind = i % 3;
    const eq = kind === 0 ? `${a}x + ${b} = ${a}x + ${b}` : kind === 1 ? `${a}x + ${b} = ${a}x + ${b + 1}` : `${a}x + ${b} = ${a + 1}x + ${b}`;
    const ans = [T('шексіз көп', 'бесконечно много', 'infinitely many'), T('түбірі жоқ', 'нет корней', 'no roots'), T('бір түбір', 'один корень', 'one root')][kind];
    return { q: T(`${eq} теңдеуінің неше түбірі бар?`, `Сколько корней у уравнения ${eq}?`, `How many roots does ${eq} have?`), o: [ans, ...[T('шексіз көп', 'бесконечно много', 'infinitely many'), T('түбірі жоқ', 'нет корней', 'no roots'), T('бір түбір', 'один корень', 'one root'), T('екі түбір', 'два корня', 'two roots')].filter((x) => x !== ans)], e: T(['0·x = 0 — кез келген x сәйкес келеді.', '0·x = 1 — бірде-бір x сәйкес келмейді.', 'x-тің коэффициенттері әртүрлі: x = 0 — жалғыз түбір.'][kind], ['0·x = 0 — подходит любое x.', '0·x = 1 — ни одно x не подходит.', 'Коэффициенты при x разные: x = 0 — единственный корень.'][kind], ['0·x = 0 — every x works.', '0·x = 1 — no x works.', 'The x-coefficients differ, so x = 0 is the only root.'][kind]) };
  });
  gen('m7-eq', 'hard', 'logic', 5, (r) => {
    const t = ri(r, 2, 5), v1 = ri(r, 40, 70), v2 = ri(r, 50, 90); const d = (v1 + v2) * t;
    return { q: T(`Арақашықтығы ${d} км екі қаладан бір мезгілде бір-біріне қарай екі көлік шықты: жылдамдықтары ${v1} км/сағ және ${v2} км/сағ. Неше сағаттан кейін кездеседі?`, `Из двух городов, расстояние между которыми ${d} км, одновременно навстречу друг другу выехали две машины со скоростями ${v1} и ${v2} км/ч. Через сколько часов они встретятся?`, `Two cars ${d} km apart drive towards each other at ${v1} and ${v2} km/h. After how many hours do they meet?`), fill: [t], e: T(`Жақындасу жылдамдығы ${v1 + v2} км/сағ; t = ${d} : ${v1 + v2} = ${t} сағ.`, `Скорость сближения ${v1 + v2} км/ч; t = ${d} : ${v1 + v2} = ${t} ч.`, `Closing speed ${v1 + v2} km/h; t = ${d} ÷ ${v1 + v2} = ${t} h.`) };
  });

  gen('m7-ineq', 'easy', 'application', 5, (r) => {
    const a = ri(r, 2, 9), b = ri(r, -10, 10), c = a * ri(r, -5, 8) + b;
    const x0 = (c - b) / a;
    return { q: T(`Теңсіздікті шеш: ${a}x ${sgn(b)} > ${c}`, `Решите неравенство: ${a}x ${sgn(b)} > ${c}`, `Solve: ${a}x ${sgn(b)} > ${c}`), o: [`x > ${x0}`, `x < ${x0}`, `x > ${c - b}`, `x ≥ ${x0}`], e: T(`${a}x > ${c - b} → x > ${x0} (оң санға бөлгенде белгі өзгермейді).`, `${a}x > ${c - b} → x > ${x0} (при делении на положительное число знак сохраняется).`, `${a}x > ${c - b} → x > ${x0} (dividing by a positive number keeps the sign).`) };
  });
  gen('m7-ineq', 'medium', 'understanding', 5, (r) => {
    const a = ri(r, 2, 9), c = a * ri(r, -5, 5);
    return { q: T(`Теңсіздікті шеш: −${a}x < ${c}`, `Решите неравенство: −${a}x < ${c}`, `Solve: −${a}x < ${c}`), o: [`x > ${-c / a}`, `x < ${-c / a}`, `x > ${c / a}`, `x < ${c / a}`].filter((v, i, arr) => arr.indexOf(v) === i).length === 4 ? [`x > ${-c / a}`, `x < ${-c / a}`, `x > ${c / a}`, `x < ${c / a}`] : null, e: T(`Теріс санға (−${a}) бөлгенде теңсіздік белгісі қарама-қарсыға өзгереді: x > ${-c / a}.`, `При делении на отрицательное число (−${a}) знак неравенства меняется: x > ${-c / a}.`, `Dividing by a negative number (−${a}) flips the sign: x > ${-c / a}.`) };
  });
  gen('m7-ineq', 'medium', 'application', 5, (r) => {
    const a = ri(r, -6, 3), b = a + ri(r, 2, 6); const ints = b - a - 1;
    return { q: T(`${a} < x < ${b} теңсіздігін қанағаттандыратын неше бүтін сан бар?`, `Сколько целых чисел удовлетворяют неравенству ${a} < x < ${b}?`, `How many integers satisfy ${a} < x < ${b}?`), fill: [ints], e: T(`${Array.from({ length: ints }, (_, k) => a + 1 + k).join(', ')} — барлығы ${ints}.`, `${Array.from({ length: ints }, (_, k) => a + 1 + k).join(', ')} — всего ${ints}.`, `${Array.from({ length: ints }, (_, k) => a + 1 + k).join(', ')} — ${ints} in total.`) };
  });

  gen('m7-func', 'easy', 'application', 5, (r) => {
    const k = ri(r, -5, 5), b = ri(r, -9, 9), x = ri(r, -5, 5); if (!k) return null; const ans = k * x + b;
    return { q: T(`f(x) = ${k}x ${sgn(b)}. f(${x}) неге тең?`, `f(x) = ${k}x ${sgn(b)}. Найдите f(${x}).`, `f(x) = ${k}x ${sgn(b)}. Find f(${x}).`), fill: neg(ans), e: T(`${k}·${par(x)} ${sgn(b)} = ${ans}.`, `${k}·${par(x)} ${sgn(b)} = ${ans}.`, `${k} × ${par(x)} ${sgn(b)} = ${ans}.`) };
  });
  gen('m7-func', 'medium', 'understanding', 5, (r) => {
    const k = ri(r, -6, 6), b = ri(r, -9, 9); if (!k) return null;
    return { q: T(`y = ${k}x ${sgn(b)} функциясы өсетін бе, кемитін бе?`, `Возрастает или убывает функция y = ${k}x ${sgn(b)}?`, `Is y = ${k}x ${sgn(b)} increasing or decreasing?`), o: k > 0 ? [T('өседі', 'возрастает', 'increasing'), T('кемиді', 'убывает', 'decreasing'), T('тұрақты', 'постоянна', 'constant')] : [T('кемиді', 'убывает', 'decreasing'), T('өседі', 'возрастает', 'increasing'), T('тұрақты', 'постоянна', 'constant')], e: T(`k = ${k} ${k > 0 ? '> 0 — өседі' : '< 0 — кемиді'}; b тек графикті жоғары-төмен жылжытады.`, `k = ${k} ${k > 0 ? '> 0 — возрастает' : '< 0 — убывает'}; b только сдвигает график.`, `k = ${k} is ${k > 0 ? 'positive — increasing' : 'negative — decreasing'}; b only shifts the graph.`) };
  });
  gen('m7-func', 'medium', 'application', 5, (r) => {
    const k = ri(r, 2, 6), b = ri(r, -10, 10), x = ri(r, -4, 6); const y = k * x + b;
    return { q: T(`y = ${k}x ${sgn(b)} функциясының мәні ${y} болатын x-ті тап.`, `При каком x значение функции y = ${k}x ${sgn(b)} равно ${y}?`, `For which x does y = ${k}x ${sgn(b)} equal ${y}?`), fill: neg(x), e: T(`${k}x ${sgn(b)} = ${y} → ${k}x = ${y - b} → x = ${x}.`, `${k}x ${sgn(b)} = ${y} → ${k}x = ${y - b} → x = ${x}.`, `${k}x ${sgn(b)} = ${y} → ${k}x = ${y - b} → x = ${x}.`) };
  });

  gen('m7-graphs', 'easy', 'knowledge', 5, (r) => {
    const k = ri(r, -6, 6), b = ri(r, -9, 9); if (!k || !b) return null;
    return { q: T(`y = ${k}x ${sgn(b)} графигі Oy осін қай нүктеде қияды?`, `В какой точке график y = ${k}x ${sgn(b)} пересекает ось Oy?`, `Where does y = ${k}x ${sgn(b)} cross the y-axis?`), o: [`(0; ${b})`, `(${b}; 0)`, `(0; ${k})`, `(${k}; ${b})`], e: T(`Oy осінде x = 0, сондықтан y = b = ${b}.`, `На оси Oy x = 0, поэтому y = b = ${b}.`, `On the y-axis x = 0, so y = b = ${b}.`) };
  });
  gen('m7-graphs', 'medium', 'application', 5, (r) => {
    const k = ri(r, 1, 5) * (r() < 0.5 ? -1 : 1), x0 = ri(r, -5, 5); const b = -k * x0;
    return { q: T(`y = ${k}x ${b ? sgn(b) : ''} графигі Ox осін қай нүктеде қияды? (абсциссасын жаз)`, `В какой точке график y = ${k}x ${b ? sgn(b) : ''} пересекает ось Ox? (укажите x)`, `Where does y = ${k}x ${b ? sgn(b) : ''} cross the x-axis? (give x)`), fill: neg(x0), e: T(`y = 0: ${k}x ${b ? sgn(b) : ''} = 0 → x = ${x0}.`, `y = 0: ${k}x ${b ? sgn(b) : ''} = 0 → x = ${x0}.`, `Set y = 0: ${k}x ${b ? sgn(b) : ''} = 0 → x = ${x0}.`) };
  });
  gen('m7-graphs', 'medium', 'understanding', 5, (r) => {
    const k = ri(r, -5, 5), b1 = ri(r, -9, 9), b2 = ri(r, -9, 9); if (!k || b1 === b2) return null;
    return { q: T(`y = ${k}x ${sgn(b1)} және y = ${k}x ${sgn(b2)} түзулері қалай орналасқан?`, `Как расположены прямые y = ${k}x ${sgn(b1)} и y = ${k}x ${sgn(b2)}?`, `How are the lines y = ${k}x ${sgn(b1)} and y = ${k}x ${sgn(b2)} placed?`), o: [T('параллель', 'параллельны', 'parallel'), T('қиылысады', 'пересекаются', 'they intersect'), T('беттеседі', 'совпадают', 'they coincide'), T('перпендикуляр', 'перпендикулярны', 'perpendicular')], e: T(`Бұрыштық коэффициенттері тең (k = ${k}), ал b әртүрлі — түзулер параллель.`, `Угловые коэффициенты равны (k = ${k}), а b разные — прямые параллельны.`, `Same slope (k = ${k}) but different b — the lines are parallel.`) };
  });

  gen('m7-poly', 'medium', 'application', 5, (r) => {
    const a = ri(r, 1, 9);
    return { q: T(`Квадратқа шығар: (x + ${a})²`, `Возведите в квадрат: (x + ${a})²`, `Expand: (x + ${a})²`), o: [`x² + ${2 * a}x + ${a * a}`, `x² + ${a * a}`, `x² + ${a}x + ${a * a}`, `x² + ${2 * a}x + ${2 * a}`], e: T(`(a + b)² = a² + 2ab + b²: x² + 2·${a}·x + ${a}² = x² + ${2 * a}x + ${a * a}.`, `(a + b)² = a² + 2ab + b²: x² + ${2 * a}x + ${a * a}.`, `(a + b)² = a² + 2ab + b²: x² + ${2 * a}x + ${a * a}.`) };
  });
  gen('m7-poly', 'medium', 'application', 5, (r) => {
    const a = ri(r, 2, 12);
    return { q: T(`Көбейткіштерге жікте: x² − ${a * a}`, `Разложите на множители: x² − ${a * a}`, `Factorise: x² − ${a * a}`), o: [`(x − ${a})(x + ${a})`, `(x − ${a})²`, `(x + ${a})²`, `(x − ${a * a})(x + 1)`], e: T(`Квадраттар айырмасы: a² − b² = (a − b)(a + b), ${a * a} = ${a}².`, `Разность квадратов: a² − b² = (a − b)(a + b), ${a * a} = ${a}².`, `Difference of squares: a² − b² = (a − b)(a + b), and ${a * a} = ${a}².`) };
  });
  gen('m7-poly', 'hard', 'logic', 5, (r) => {
    const n = ri(r, 21, 99), m = ri(r, 1, 9); const ans = (n + m) * (n - m);
    return { q: T(`Ауызша есепте: ${n + m} · ${n - m}`, `Вычислите устно: ${n + m} · ${n - m}`, `Calculate mentally: ${n + m} × ${n - m}`), fill: [ans], e: T(`(a + b)(a − b) = a² − b²: ${n}² − ${m}² = ${n * n} − ${m * m} = ${ans}.`, `(a + b)(a − b) = a² − b²: ${n}² − ${m}² = ${n * n} − ${m * m} = ${ans}.`, `(a + b)(a − b) = a² − b²: ${n}² − ${m}² = ${n * n} − ${m * m} = ${ans}.`) };
  });

  gen('m7-mono', 'easy', 'knowledge', 5, (r) => {
    const a = ri(r, 2, 9), p = ri(r, 1, 5), q = ri(r, 1, 5);
    return { q: T(`${a}x${p > 1 ? '^' + p : ''}y${q > 1 ? '^' + q : ''} бірмүшесінің дәрежесі нешеге тең?`, `Какова степень одночлена ${a}x${p > 1 ? '^' + p : ''}y${q > 1 ? '^' + q : ''}?`, `What is the degree of the monomial ${a}x${p > 1 ? '^' + p : ''}y${q > 1 ? '^' + q : ''}?`), o: opts(p + q, [p * q, a, a + p + q], r), e: T(`Дәреже — айнымалылар дәрежелерінің қосындысы: ${p} + ${q} = ${p + q}.`, `Степень — сумма показателей переменных: ${p} + ${q} = ${p + q}.`, `The degree is the sum of the exponents: ${p} + ${q} = ${p + q}.`) };
  });
  gen('m7-mono', 'medium', 'application', 5, (r) => {
    const a = ri(r, 2, 7), b = ri(r, 2, 7), p = ri(r, 2, 4), q = ri(r, 2, 4);
    return { q: T(`Көбейт: ${a}x^${p} · ${b}x^${q}`, `Умножьте: ${a}x^${p} · ${b}x^${q}`, `Multiply: ${a}x^${p} · ${b}x^${q}`), o: [`${a * b}x^${p + q}`, `${a * b}x^${p * q}`, `${a + b}x^${p + q}`, `${a * b}x^${p + q + 1}`], e: T(`Коэффициенттерді көбейтеміз, дәреже көрсеткіштерін қосамыз: ${a * b}x^${p + q}.`, `Коэффициенты перемножаем, показатели складываем: ${a * b}x^${p + q}.`, `Multiply the numbers and add the exponents: ${a * b}x^${p + q}.`) };
  });
  gen('m7-mono', 'medium', 'application', 5, (r) => {
    const a = ri(r, 2, 4), p = ri(r, 2, 3), k = ri(r, 2, 3);
    return { q: T(`Дәрежеге шығар: (${a}x^${p})^${k}`, `Возведите в степень: (${a}x^${p})^${k}`, `Raise to the power: (${a}x^${p})^${k}`), o: [`${a ** k}x^${p * k}`, `${a * k}x^${p * k}`, `${a ** k}x^${p + k}`, `${a}x^${p * k}`], e: T(`Әр көбейткішті ${k}-дәрежеге: ${a}^${k} = ${a ** k}, (x^${p})^${k} = x^${p * k}.`, `Каждый множитель в степень ${k}: ${a}^${k} = ${a ** k}, (x^${p})^${k} = x^${p * k}.`, `Raise each factor: ${a}^${k} = ${a ** k} and (x^${p})^${k} = x^${p * k}.`) };
  });

  gen('m7-geom', 'easy', 'application', 5, (r) => {
    const ab = ri(r, 3, 20), bc = ri(r, 2, 20);
    return { q: T(`B нүктесі AC кесіндісінде жатыр. AB = ${ab} см, BC = ${bc} см. AC неге тең?`, `Точка B лежит на отрезке AC. AB = ${ab} см, BC = ${bc} см. Найдите AC.`, `B lies on segment AC. AB = ${ab} cm, BC = ${bc} cm. Find AC.`), fill: [ab + bc], e: T(`AC = AB + BC = ${ab} + ${bc} = ${ab + bc} см.`, `AC = AB + BC = ${ab} + ${bc} = ${ab + bc} см.`, `AC = AB + BC = ${ab} + ${bc} = ${ab + bc} cm.`) };
  });
  gen('m7-geom', 'easy', 'application', 5, (r) => {
    const ac = 2 * ri(r, 3, 30);
    return { q: T(`M — AC кесіндісінің ортасы, AC = ${ac} см. AM неге тең?`, `M — середина отрезка AC, AC = ${ac} см. Найдите AM.`, `M is the midpoint of AC, AC = ${ac} cm. Find AM.`), fill: [ac / 2], e: T(`Орта кесіндіні тең екіге бөледі: ${ac} : 2 = ${ac / 2} см.`, `Середина делит отрезок пополам: ${ac} : 2 = ${ac / 2} см.`, `A midpoint halves the segment: ${ac} ÷ 2 = ${ac / 2} cm.`) };
  });
  gen('m7-geom', 'medium', 'knowledge', 5, (r, i) => {
    const items = [
      [T('Екі нүкте арқылы неше түзу жүргізуге болады?', 'Сколько прямых можно провести через две точки?', 'How many lines pass through two points?'), T('тек біреу', 'только одну', 'exactly one'), [T('екеу', 'две', 'two'), T('шексіз көп', 'бесконечно много', 'infinitely many'), T('бірде-бір', 'ни одной', 'none')]],
      [T('Сәуленің неше ұшы бар?', 'Сколько концов у луча?', 'How many endpoints does a ray have?'), T('біреу', 'один', 'one'), [T('екеу', 'два', 'two'), T('жоқ', 'нет', 'none'), T('шексіз', 'бесконечно', 'infinitely many')]],
      [T('Кесіндінің неше ұшы бар?', 'Сколько концов у отрезка?', 'How many endpoints does a segment have?'), T('екеу', 'два', 'two'), [T('біреу', 'один', 'one'), T('жоқ', 'нет', 'none'), T('үшеу', 'три', 'three')]],
      [T('Дәлелдеусіз қабылданатын тұжырым қалай аталады?', 'Как называется утверждение, принимаемое без доказательства?', 'What is a statement accepted without proof called?'), T('аксиома', 'аксиома', 'an axiom'), [T('теорема', 'теорема', 'a theorem'), T('анықтама', 'определение', 'a definition'), T('салдар', 'следствие', 'a corollary')]],
      [T('Дәлелдеуді қажет ететін тұжырым қалай аталады?', 'Как называется утверждение, которое требует доказательства?', 'What is a statement that needs a proof called?'), T('теорема', 'теорема', 'a theorem'), [T('аксиома', 'аксиома', 'an axiom'), T('кесінді', 'отрезок', 'a segment'), T('сәуле', 'луч', 'a ray')]],
    ][i % 5];
    return { q: items[0], o: [items[1], ...items[2]], e: T(`Дұрыс жауап: ${items[1][0]}.`, `Правильный ответ: ${items[1][1]}.`, `The answer is ${items[1][2]}.`) };
  });

  gen('m7-tri', 'easy', 'application', 5, (r) => {
    const a = ri(r, 20, 90), b = ri(r, 20, 90); if (a + b >= 170) return null;
    return { q: T(`Үшбұрыштың екі бұрышы ${a}° және ${b}°. Үшінші бұрышы неше градус?`, `Два угла треугольника ${a}° и ${b}°. Найдите третий угол.`, `Two angles of a triangle are ${a}° and ${b}°. Find the third.`), fill: [180 - a - b], e: T(`Үшбұрыш бұрыштарының қосындысы 180°: 180 − ${a} − ${b} = ${180 - a - b}°.`, `Сумма углов треугольника 180°: 180 − ${a} − ${b} = ${180 - a - b}°.`, `Angles in a triangle add to 180°: 180 − ${a} − ${b} = ${180 - a - b}°.`) };
  });
  gen('m7-tri', 'medium', 'application', 5, (r) => {
    const top = 2 * ri(r, 10, 70);
    return { q: T(`Тең бүйірлі үшбұрыштың төбесіндегі бұрышы ${top}°. Табанындағы бұрышы неше градус?`, `Угол при вершине равнобедренного треугольника ${top}°. Найдите угол при основании.`, `The apex angle of an isosceles triangle is ${top}°. Find a base angle.`), fill: [(180 - top) / 2], e: T(`Табандағы бұрыштар тең: (180 − ${top}) : 2 = ${(180 - top) / 2}°.`, `Углы при основании равны: (180 − ${top}) : 2 = ${(180 - top) / 2}°.`, `Base angles are equal: (180 − ${top}) ÷ 2 = ${(180 - top) / 2}°.`) };
  });
  gen('m7-tri', 'medium', 'logic', 5, (r) => {
    const a = ri(r, 2, 12), b = ri(r, 2, 12); const c = ri(r, 1, a + b + 3); const ok = c < a + b && a < b + c && b < a + c;
    return { q: T(`Қабырғалары ${a}, ${b} және ${c} болатын үшбұрыш бола ма?`, `Существует ли треугольник со сторонами ${a}, ${b} и ${c}?`, `Can a triangle have sides ${a}, ${b} and ${c}?`), o: ok ? [T('иә', 'да', 'yes'), T('жоқ', 'нет', 'no')] : [T('жоқ', 'нет', 'no'), T('иә', 'да', 'yes')], e: T(`Үшбұрыш теңсіздігі: әр қабырға қалған екеуінің қосындысынан кіші болуы керек. ${ok ? 'Орындалады' : 'Орындалмайды'}.`, `Неравенство треугольника: каждая сторона меньше суммы двух других. ${ok ? 'Выполняется' : 'Не выполняется'}.`, `Triangle inequality: each side must be shorter than the other two together. ${ok ? 'It holds' : 'It fails'}.`) };
  });

  gen('m7-ang', 'easy', 'application', 5, (r) => {
    const a = ri(r, 20, 160); if (a === 90) return null;
    return { q: T(`Сыбайлас бұрыштардың бірі ${a}°. Екіншісі неше градус?`, `Один из смежных углов ${a}°. Найдите другой.`, `One of two adjacent angles on a line is ${a}°. Find the other.`), fill: [180 - a], e: T(`Сыбайлас бұрыштардың қосындысы 180°: ${180 - a}°.`, `Сумма смежных углов 180°: ${180 - a}°.`, `Adjacent angles on a line add to 180°: ${180 - a}°.`) };
  });
  gen('m7-ang', 'easy', 'knowledge', 5, (r) => {
    const a = ri(r, 15, 165); if (a === 90) return null;
    return { q: T(`Екі түзу қиылысқанда бір бұрыш ${a}° болды. Оған вертикаль бұрыш неше градус?`, `При пересечении двух прямых один угол равен ${a}°. Чему равен вертикальный ему угол?`, `Two lines cross and one angle is ${a}°. What is the vertically opposite angle?`), o: opts(a, [180 - a, 90 - a > 0 ? 90 - a : 360 - a, 2 * a], r), e: T(`Вертикаль бұрыштар тең: ${a}°.`, `Вертикальные углы равны: ${a}°.`, `Vertically opposite angles are equal: ${a}°.`) };
  });
  gen('m7-ang', 'medium', 'understanding', 5, (r) => {
    const a = ri(r, 25, 155); if (a === 90) return null;
    return { q: T(`Екі параллель түзуді қиюшы қиғанда бір ішкі айқыш бұрыш ${a}°. Екінші ішкі айқыш бұрыш неге тең?`, `Две параллельные прямые пересечены секущей. Один из внутренних накрест лежащих углов ${a}°. Найдите другой.`, `Two parallel lines are cut by a transversal. One alternate interior angle is ${a}°. Find the other.`), o: opts(a, [180 - a, 90, 2 * a > 180 ? a / 2 : 2 * a], r), e: T(`Параллель түзулерде ішкі айқыш бұрыштар тең: ${a}°.`, `При параллельных прямых внутренние накрест лежащие углы равны: ${a}°.`, `With parallel lines, alternate interior angles are equal: ${a}°.`) };
  });

  gen('m7-coordp', 'easy', 'application', 5, (r) => {
    const x1 = 2 * ri(r, -5, 5), y1 = 2 * ri(r, -5, 5), x2 = 2 * ri(r, -5, 5), y2 = 2 * ri(r, -5, 5); if (x1 === x2 && y1 === y2) return null;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return { q: T(`A(${x1}; ${y1}) және B(${x2}; ${y2}) кесіндісінің ортасын тап.`, `Найдите середину отрезка с концами A(${x1}; ${y1}) и B(${x2}; ${y2}).`, `Find the midpoint of A(${x1}; ${y1}) and B(${x2}; ${y2}).`), o: [`(${mx}; ${my})`, `(${x1 + x2}; ${y1 + y2})`, `(${(x2 - x1) / 2}; ${(y2 - y1) / 2})`, `(${my}; ${mx})`].filter((v, i, a) => a.indexOf(v) === i).length === 4 ? [`(${mx}; ${my})`, `(${x1 + x2}; ${y1 + y2})`, `(${(x2 - x1) / 2}; ${(y2 - y1) / 2})`, `(${my}; ${mx})`] : null, e: T(`Ортаның координаталары — ұштарының координаталарының арифметикалық ортасы: (${mx}; ${my}).`, `Координаты середины — средние арифметические координат концов: (${mx}; ${my}).`, `Average the coordinates: (${mx}; ${my}).`) };
  });
  gen('m7-coordp', 'easy', 'understanding', 5, (r) => {
    const x = ri(r, -9, 9), y = ri(r, -9, 9); if (!x || !y) return null;
    return { q: T(`A(${x}; ${y}) нүктесіне координаталар басына қатысты симметриялы нүкте?`, `Какая точка симметрична A(${x}; ${y}) относительно начала координат?`, `Which point is symmetric to A(${x}; ${y}) about the origin?`), o: [`(${-x}; ${-y})`, `(${-x}; ${y})`, `(${x}; ${-y})`, `(${y}; ${x})`], e: T(`Басқа қатысты симметрияда екі координатаның да таңбасы өзгереді.`, `При симметрии относительно начала координат меняются знаки обеих координат.`, `Symmetry about the origin changes the sign of both coordinates.`) };
  });
  gen('m7-coordp', 'medium', 'application', 5, (r) => {
    const k = ri(r, -4, 4), b = ri(r, -6, 6), x = ri(r, -4, 4); if (!k) return null; const y = k * x + b; const lie = r() < 0.5; const yy = lie ? y : y + ri(r, 1, 3);
    return { q: T(`M(${x}; ${yy}) нүктесі y = ${k}x ${sgn(b)} графигінде жата ма?`, `Принадлежит ли точка M(${x}; ${yy}) графику y = ${k}x ${sgn(b)}?`, `Does M(${x}; ${yy}) lie on y = ${k}x ${sgn(b)}?`), o: lie ? [T('иә', 'да', 'yes'), T('жоқ', 'нет', 'no')] : [T('жоқ', 'нет', 'no'), T('иә', 'да', 'yes')], e: T(`x = ${x} болғанда y = ${y}; ${lie ? 'сәйкес келеді' : `${yy} ≠ ${y}, сәйкес келмейді`}.`, `При x = ${x} y = ${y}; ${lie ? 'совпадает' : `${yy} ≠ ${y}, не принадлежит`}.`, `At x = ${x}, y = ${y}; ${lie ? 'it matches' : `${yy} ≠ ${y}, so no`}.`) };
  });

  (await import('./math3.mjs')).more3(gen, { L, opts, dec, fr, gcd, ri, pick, neg, sgn, par });
}
