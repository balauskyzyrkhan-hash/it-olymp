// MATH WORLD — practice bank: 15 questions per topic, generated from templates with checked answers.
// Every template computes its own answer, so numbers and keys always agree.
const L = (kz, ru, en) => [kz, ru, en];
function rng(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) || 1;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const dec = (x) => { const s = String(Math.round(x * 1000) / 1000); return [s.replace('.', ','), s.replace('.', ','), s]; };
const num = (x) => String(Math.round(x * 1000) / 1000);
/** four different numeric options, the correct one first */
function opts(correct, cands, r, asDec = false) {
  const set = [correct];
  for (const c of cands) if (Number.isFinite(c) && !set.some((v) => Math.abs(v - c) < 1e-9)) set.push(c);
  let k = 1;
  while (set.length < 4) { const c = correct + (r() < 0.5 ? -k : k) * (Math.abs(correct) >= 10 ? Math.ceil(Math.abs(correct) / 10) : 1); if (!set.some((v) => Math.abs(v - c) < 1e-9)) set.push(c); k++; }
  return set.slice(0, 4).map((v) => (asDec || !Number.isInteger(v) ? dec(v) : String(v)));
}
const fr = (n, d) => `${n}/${d}`;

export const questions = [];
function gen(topic, d, s, n, fn) {
  const r = rng(hash(topic + d + s + questions.length));
  const texts = new Set(questions.filter((q) => q.t === topic).map((q) => JSON.stringify(q.q)));
  for (let i = 0, tries = 0; i < n && tries < 200; tries++) {
    const x = fn(r, i);
    if (!x || x.o === null) continue;
    if (x.o && new Set(x.o.map((o) => JSON.stringify(o))).size !== x.o.length) continue;
    const key = JSON.stringify(x.q);
    if (texts.has(key)) continue;
    texts.add(key);
    questions.push({ t: topic, d, s, type: x.fill ? 'fill_blank' : 'single', ...x });
    i++;
  }
}
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

// ======================================================================= GRADE 5
gen('m5-nat', 'easy', 'knowledge', 5, (r) => {
  const a = ri(r, 1, 9), b = ri(r, 0, 9), c = ri(r, 0, 9), d = ri(r, 1, 9); const n = a * 1000 + b * 100 + c * 10 + d;
  return { q: L(`${n} санында неше жүздік бар (жүздіктер разрядындағы цифр)?`, `Какая цифра стоит в разряде сотен числа ${n}?`, `Which digit is in the hundreds place of ${n}?`), o: opts(b, [a, c, d], r), e: L(`${n}: мыңдық — ${a}, жүздік — ${b}, ондық — ${c}, бірлік — ${d}.`, `${n}: тысячи — ${a}, сотни — ${b}, десятки — ${c}, единицы — ${d}.`, `${n}: thousands ${a}, hundreds ${b}, tens ${c}, ones ${d}.`) };
});
gen('m5-nat', 'easy', 'application', 5, (r) => {
  const n = ri(r, 1000, 9999); const ans = Math.round(n / 100) * 100;
  return { q: L(`${n} санын жүздікке дейін дөңгелекте.`, `Округлите число ${n} до сотен.`, `Round ${n} to the nearest hundred.`), o: opts(ans, [Math.floor(n / 100) * 100 === ans ? ans + 100 : Math.floor(n / 100) * 100, Math.round(n / 10) * 10, Math.round(n / 1000) * 1000], r), e: L(`Ондықтар цифры ${Math.floor(n / 10) % 10}: ${Math.floor(n / 10) % 10 >= 5 ? '5-тен кіші емес, жүздік бірге артады' : '5-тен кіші, жүздік өзгермейді'} → ${ans}.`, `Цифр десятков ${Math.floor(n / 10) % 10}: ${Math.floor(n / 10) % 10 >= 5 ? 'не меньше 5, сотни увеличиваются на 1' : 'меньше 5, сотни не меняются'} → ${ans}.`, `The tens digit is ${Math.floor(n / 10) % 10}, so we round ${Math.floor(n / 10) % 10 >= 5 ? 'up' : 'down'} → ${ans}.`) };
});
gen('m5-nat', 'medium', 'logic', 5, (r) => {
  const ds = [ri(r, 1, 9), ri(r, 0, 9), ri(r, 0, 9)]; if (new Set(ds).size < 3 || ds.includes(0) && ds.filter((x) => x).length < 2) return null;
  const sorted = [...ds].sort((a, b) => b - a); const max = Number(sorted.join(''));
  const asc = [...ds].sort((a, b) => a - b); if (asc[0] === 0) { const k = asc.findIndex((x) => x > 0); [asc[0], asc[k]] = [asc[k], asc[0]]; }
  const min = Number(asc.join(''));
  return { q: L(`${ds.join(', ')} цифрларынан (әрқайсысын бір рет) құрылған ең үлкен үш таңбалы сан мен ең кіші үш таңбалы санның айырмасын тап.`, `Из цифр ${ds.join(', ')} (каждая по одному разу) составили наибольшее и наименьшее трёхзначные числа. Найдите их разность.`, `Using the digits ${ds.join(', ')} once each, form the largest and the smallest three-digit numbers. Find their difference.`), o: opts(max - min, [max + min, max - min + 9, max - min - 90], r), e: L(`Ең үлкені ${max}, ең кішісі ${min} (0 басында тұрмайды). ${max} − ${min} = ${max - min}.`, `Наибольшее ${max}, наименьшее ${min} (0 не может стоять первым). ${max} − ${min} = ${max - min}.`, `Largest ${max}, smallest ${min} (0 cannot come first). ${max} − ${min} = ${max - min}.`) };
});

gen('m5-ops', 'easy', 'application', 5, (r) => {
  const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 10, 40); const ans = c + a * b;
  return { q: L(`Есепте: ${c} + ${a} · ${b}`, `Вычислите: ${c} + ${a} · ${b}`, `Calculate: ${c} + ${a} · ${b}`), o: opts(ans, [(c + a) * b, c + a + b, c * a + b], r), e: L(`Алдымен көбейту: ${a} · ${b} = ${a * b}, содан кейін қосу: ${c} + ${a * b} = ${ans}.`, `Сначала умножение: ${a} · ${b} = ${a * b}, затем сложение: ${c} + ${a * b} = ${ans}.`, `Multiply first: ${a} · ${b} = ${a * b}, then add: ${c} + ${a * b} = ${ans}.`) };
});
gen('m5-ops', 'medium', 'application', 5, (r) => {
  const a = ri(r, 12, 60), b = ri(r, 2, 9), c = ri(r, 2, 6); const ans = (a - b) * c;
  return { q: L(`Есепте: (${a} − ${b}) · ${c}`, `Вычислите: (${a} − ${b}) · ${c}`, `Calculate: (${a} − ${b}) · ${c}`), o: opts(ans, [a - b * c, a * c - b, (a + b) * c], r), e: L(`Жақша ішіндегі амал бірінші: ${a} − ${b} = ${a - b}; ${a - b} · ${c} = ${ans}.`, `Сначала действие в скобках: ${a} − ${b} = ${a - b}; ${a - b} · ${c} = ${ans}.`, `Brackets first: ${a} − ${b} = ${a - b}; ${a - b} · ${c} = ${ans}.`) };
});
gen('m5-ops', 'easy', 'understanding', 5, (r) => {
  const q = ri(r, 12, 99), d = ri(r, 3, 9), rem = ri(r, 1, d - 1); const n = q * d + rem;
  return { q: L(`${n} санын ${d}-ге бөлгенде қалдық нешеге тең?`, `Какой остаток при делении ${n} на ${d}?`, `What is the remainder when ${n} is divided by ${d}?`), fill: [rem], e: L(`${n} = ${d} · ${q} + ${rem}, қалдық ${rem} (ол бөлгіштен кіші).`, `${n} = ${d} · ${q} + ${rem}, остаток ${rem} (он меньше делителя).`, `${n} = ${d} · ${q} + ${rem}, so the remainder is ${rem} (less than the divisor).`) };
});

gen('m5-div', 'easy', 'knowledge', 5, (r) => {
  const base = ri(r, 101, 999); const k = pick(r, [3, 9, 5, 2]); const n = base - (base % k) + (r() < 0.5 ? 0 : 1);
  const yes = n % k === 0; const sum = String(n).split('').reduce((a, c) => a + +c, 0);
  const rule = { 2: L('соңғы цифры жұп', 'последняя цифра чётная', 'the last digit is even'), 5: L('соңғы цифры 0 не 5', 'последняя цифра 0 или 5', 'it ends in 0 or 5'), 3: L(`цифрлар қосындысы (${sum}) 3-ке бөлінеді`, `сумма цифр (${sum}) делится на 3`, `its digit sum (${sum}) is divisible by 3`), 9: L(`цифрлар қосындысы (${sum}) 9-ға бөлінеді`, `сумма цифр (${sum}) делится на 9`, `its digit sum (${sum}) is divisible by 9`) }[k];
  return { q: L(`${n} саны ${k}-ге қалдықсыз бөліне ме?`, `Делится ли ${n} на ${k} без остатка?`, `Is ${n} divisible by ${k}?`), o: yes ? [L('иә', 'да', 'yes'), L('жоқ', 'нет', 'no')] : [L('жоқ', 'нет', 'no'), L('иә', 'да', 'yes')], e: L(`Сан ${k}-ге бөлінеді, егер ${rule[0]}. ${n}: ${yes ? 'бөлінеді' : 'бөлінбейді'}.`, `Число делится на ${k}, если ${rule[1]}. ${n}: ${yes ? 'делится' : 'не делится'}.`, `A number is divisible by ${k} if ${rule[2]}. ${n}: ${yes ? 'yes' : 'no'}.`) };
});
gen('m5-div', 'medium', 'application', 5, (r) => {
  const a0 = ri(r, 2, 9), b0 = ri(r, 2, 9), g = ri(r, 2, 8); if (gcd(a0, b0) !== 1 || a0 === b0) return null; const a = a0 * g, b = b0 * g;
  return { q: L(`${a} және ${b} сандарының ең үлкен ортақ бөлгішін (ЕҮОБ) тап.`, `Найдите наибольший общий делитель (НОД) чисел ${a} и ${b}.`, `Find the greatest common divisor (GCD) of ${a} and ${b}.`), o: opts(g, [a0 * b0 * g, Math.min(a, b), g * 2 <= Math.min(a, b) ? g * 2 : 1], r), e: L(`${a} = ${g} · ${a0}, ${b} = ${g} · ${b0}; ${a0} мен ${b0} өзара жай, сондықтан ЕҮОБ = ${g}.`, `${a} = ${g} · ${a0}, ${b} = ${g} · ${b0}; ${a0} и ${b0} взаимно просты, поэтому НОД = ${g}.`, `${a} = ${g} · ${a0} and ${b} = ${g} · ${b0}; ${a0} and ${b0} share no factor, so GCD = ${g}.`) };
});
gen('m5-div', 'medium', 'knowledge', 5, (r) => {
  const primes = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]; const p = pick(r, primes);
  const comps = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 95].filter((c) => Math.abs(c - p) < 40); if (comps.length < 3) return null;
  const c = [comps[0], comps[Math.floor(comps.length / 2)], comps[comps.length - 1]];
  const why = (x) => { for (let d = 3; d < x; d++) if (x % d === 0) return `${x} = ${d} · ${x / d}`; return ''; };
  return { q: L('Қай сан жай сан?', 'Какое из чисел простое?', 'Which number is prime?'), o: [String(p), ...c.map(String)], e: L(`${p} тек 1-ге және өзіне бөлінеді. Қалғандары құрама: ${c.map(why).join('; ')}.`, `${p} делится только на 1 и на себя. Остальные составные: ${c.map(why).join('; ')}.`, `${p} has only the factors 1 and itself. The others are composite: ${c.map(why).join('; ')}.`) };
});

gen('m5-frac', 'easy', 'knowledge', 5, (r) => {
  const d = ri(r, 3, 12), n = ri(r, 1, d - 2); const k = ri(r, 2, 5); if (gcd(n, d) !== 1 || gcd(n + 1, d) !== 1) return null;
  return { q: L(`${fr(n * k, d * k)} бөлшегін қысқарт.`, `Сократите дробь ${fr(n * k, d * k)}.`, `Simplify ${fr(n * k, d * k)}.`), o: [fr(n, d), fr(n * k, d), fr(n, d * k), fr(n + 1, d)], e: L(`Алым мен бөлімді ${k}-ге бөлеміз: ${fr(n * k, d * k)} = ${fr(n, d)}.`, `Делим числитель и знаменатель на ${k}: ${fr(n * k, d * k)} = ${fr(n, d)}.`, `Divide top and bottom by ${k}: ${fr(n * k, d * k)} = ${fr(n, d)}.`) };
});
gen('m5-frac', 'easy', 'understanding', 5, (r) => {
  const d1 = ri(r, 3, 9), d2 = ri(r, 3, 9), n1 = ri(r, 1, d1 - 1), n2 = ri(r, 1, d2 - 1); if (n1 * d2 === n2 * d1 || d1 === d2) return null;
  const big = n1 * d2 > n2 * d1 ? fr(n1, d1) : fr(n2, d2); const small = big === fr(n1, d1) ? fr(n2, d2) : fr(n1, d1);
  return { q: L(`Қай бөлшек үлкен: ${fr(n1, d1)} әлде ${fr(n2, d2)}?`, `Какая дробь больше: ${fr(n1, d1)} или ${fr(n2, d2)}?`, `Which fraction is greater: ${fr(n1, d1)} or ${fr(n2, d2)}?`), o: [big, small, L('тең', 'они равны', 'they are equal')], e: L(`Ортақ бөлімге келтіреміз: ${fr(n1 * d2, d1 * d2)} және ${fr(n2 * d1, d1 * d2)}. Демек ${big} үлкен.`, `Приводим к общему знаменателю: ${fr(n1 * d2, d1 * d2)} и ${fr(n2 * d1, d1 * d2)}. Значит, больше ${big}.`, `Common denominator: ${fr(n1 * d2, d1 * d2)} and ${fr(n2 * d1, d1 * d2)}, so ${big} is greater.`) };
});
gen('m5-frac', 'medium', 'application', 5, (r) => {
  const d = pick(r, [3, 4, 5, 6, 8, 10]), n = ri(r, 1, d - 1), m = d * ri(r, 3, 12); const ans = (m / d) * n;
  return { q: L(`${m}-нің ${fr(n, d)} бөлігін тап.`, `Найдите ${fr(n, d)} от числа ${m}.`, `Find ${fr(n, d)} of ${m}.`), o: opts(ans, [m / d, m * n, m - ans], r), e: L(`${m} : ${d} = ${m / d}, ${m / d} · ${n} = ${ans}.`, `${m} : ${d} = ${m / d}, ${m / d} · ${n} = ${ans}.`, `${m} ÷ ${d} = ${m / d}, then ${m / d} × ${n} = ${ans}.`) };
});

gen('m5-dec', 'easy', 'application', 5, (r) => {
  const a = ri(r, 11, 99) / 10, b = ri(r, 101, 999) / 100; const ans = Math.round((a + b) * 100) / 100;
  return { q: L(`Есепте: ${dec(a)[0]} + ${dec(b)[0]}`, `Вычислите: ${dec(a)[1]} + ${dec(b)[1]}`, `Calculate: ${dec(a)[2]} + ${dec(b)[2]}`), o: opts(ans, [Math.round((a * 10 + b * 10)) / 100 * 10 / 10, ans + 1, Math.round((a / 10 + b) * 100) / 100], r, true), e: L(`Үтірді үтірдің астына жазып қосамыз: ${dec(ans)[0]}.`, `Записываем запятую под запятой и складываем: ${dec(ans)[1]}.`, `Line up the decimal points and add: ${dec(ans)[2]}.`) };
});
gen('m5-dec', 'easy', 'understanding', 5, (r) => {
  const a = ri(r, 101, 999) / 100, b = Math.round((a + (r() < 0.5 ? 0.1 : -0.01) * ri(r, 1, 5)) * 100) / 100; if (a === b || b <= 0) return null;
  const big = Math.max(a, b), small = Math.min(a, b);
  return { q: L(`Қай сан үлкен: ${dec(a)[0]} әлде ${dec(b)[0]}?`, `Какое число больше: ${dec(a)[1]} или ${dec(b)[1]}?`, `Which is greater: ${dec(a)[2]} or ${dec(b)[2]}?`), o: [dec(big), dec(small), L('тең', 'равны', 'they are equal')], e: L(`Разрядтарды солдан оңға салыстырамыз: ${dec(big)[0]} > ${dec(small)[0]}.`, `Сравниваем разряды слева направо: ${dec(big)[1]} > ${dec(small)[1]}.`, `Compare place by place from the left: ${dec(big)[2]} > ${dec(small)[2]}.`) };
});
gen('m5-dec', 'medium', 'application', 5, (r) => {
  const a = ri(r, 12, 95) / 10, k = pick(r, [10, 100, 1000]); const ans = Math.round(a * k * 1000) / 1000;
  return { q: L(`${dec(a)[0]} · ${k} = ?`, `${dec(a)[1]} · ${k} = ?`, `${dec(a)[2]} × ${k} = ?`), o: opts(ans, [ans / 10, ans * 10, a + k], r, true), e: L(`${k}-ға көбейткенде үтір оңға ${String(k).length - 1} таңбаға жылжиды: ${dec(ans)[0]}.`, `При умножении на ${k} запятая переносится вправо на ${String(k).length - 1} знак(а): ${dec(ans)[1]}.`, `Multiplying by ${k} moves the decimal point ${String(k).length - 1} place(s) right: ${dec(ans)[2]}.`) };
});

gen('m5-pct', 'easy', 'knowledge', 5, (r) => {
  const p = pick(r, [10, 20, 25, 50, 75, 5, 40]); const n = pick(r, [20, 40, 60, 80, 120, 200, 400]); const ans = (n * p) / 100; if (!Number.isInteger(ans)) return null;
  return { q: L(`${n}-нің ${p}%-ын тап.`, `Найдите ${p}% от ${n}.`, `Find ${p}% of ${n}.`), o: opts(ans, [n / p, n - ans, p], r), e: L(`${p}% = ${p}/100. ${n} · ${p} : 100 = ${ans}.`, `${p}% = ${p}/100. ${n} · ${p} : 100 = ${ans}.`, `${p}% = ${p}/100, so ${n} × ${p} ÷ 100 = ${ans}.`) };
});
gen('m5-pct', 'easy', 'understanding', 5, (r) => {
  const [p, f] = pick(r, [[50, '1/2'], [25, '1/4'], [20, '1/5'], [10, '1/10'], [75, '3/4'], [40, '2/5']]);
  return { q: L(`${p}% қай бөлшекке тең?`, `Какой дроби равны ${p}%?`, `Which fraction equals ${p}%?`), o: [f, ...['1/3', '2/3', '1/8', '3/5', '1/2', '1/4', '1/5', '3/10'].filter((x) => x !== f).slice(0, 3)], e: L(`${p}% = ${p}/100 = ${f}.`, `${p}% = ${p}/100 = ${f}.`, `${p}% = ${p}/100 = ${f}.`) };
});
gen('m5-pct', 'medium', 'application', 5, (r) => {
  const price = pick(r, [800, 1200, 1500, 2000, 2400, 3000, 5000]), p = pick(r, [10, 20, 25, 30]); const ans = price - (price * p) / 100;
  return { q: L(`Кітаптың бағасы ${price} теңге. Жеңілдік ${p}%. Жаңа бағасы қанша?`, `Книга стоит ${price} тенге. Скидка ${p}%. Сколько стоит книга со скидкой?`, `A book costs ${price} tenge. With a ${p}% discount, what is the new price?`), o: opts(ans, [(price * p) / 100, price - p, price + (price * p) / 100], r), e: L(`Жеңілдік: ${price} · ${p}% = ${(price * p) / 100}. Жаңа баға: ${price} − ${(price * p) / 100} = ${ans} теңге.`, `Скидка: ${price} · ${p}% = ${(price * p) / 100}. Новая цена: ${price} − ${(price * p) / 100} = ${ans} тенге.`, `Discount: ${p}% of ${price} = ${(price * p) / 100}. New price: ${price} − ${(price * p) / 100} = ${ans} tenge.`) };
});

gen('m5-angles', 'easy', 'knowledge', 5, (r) => {
  const a = ri(r, 5, 175); if (a === 90) return null; const kind = a < 90 ? 0 : 1;
  const names = [L('сүйір', 'острый', 'acute'), L('доғал', 'тупой', 'obtuse'), L('тік', 'прямой', 'right'), L('жазыңқы', 'развёрнутый', 'straight')];
  return { q: L(`${a}° бұрыш қандай бұрыш?`, `Какой угол ${a}°?`, `What kind of angle is ${a}°?`), o: [names[kind], names[1 - kind], names[2], names[3]], e: L(`Сүйір бұрыш 90°-тан кіші, доғал бұрыш 90°-тан үлкен, бірақ 180°-тан кіші. ${a}° — ${names[kind][0]}.`, `Острый угол меньше 90°, тупой — больше 90°, но меньше 180°. ${a}° — ${names[kind][1]}.`, `An acute angle is less than 90°, an obtuse angle is between 90° and 180°. ${a}° is ${names[kind][2]}.`) };
});
gen('m5-angles', 'easy', 'application', 5, (r) => {
  const a = ri(r, 15, 165); if (a === 90) return null; const ans = 180 - a;
  return { q: L(`Жазыңқы бұрыш сәулемен екіге бөлінді. Бір бұрыш ${a}°. Екіншісі неше градус?`, `Развёрнутый угол разделили лучом на два угла. Один из них ${a}°. Найдите другой.`, `A straight angle is split by a ray into two angles. One is ${a}°. Find the other.`), o: opts(ans, [90 - a > 0 ? 90 - a : 360 - a, a, 360 - a], r), e: L(`Жазыңқы бұрыш 180°: 180° − ${a}° = ${ans}°.`, `Развёрнутый угол 180°: 180° − ${a}° = ${ans}°.`, `A straight angle is 180°: 180° − ${a}° = ${ans}°.`) };
});
gen('m5-angles', 'medium', 'understanding', 5, (r) => {
  const h = ri(r, 1, 11); const ans = Math.min(h * 30, 360 - h * 30); if (h === 6) return null;
  return { q: L(`Сағат дәл ${h}:00 көрсетіп тұр. Тілдер арасындағы бұрыш неше градус?`, `Часы показывают ровно ${h}:00. Какой угол между стрелками?`, `A clock shows exactly ${h}:00. What is the angle between the hands?`), o: opts(ans, [h * 30 === ans ? 360 - ans : h * 30, h * 6, ans + 30], r), e: L(`Әр сағат аралығы 360° : 12 = 30°. ${Math.min(h, 12 - h)} аралық → ${ans}°.`, `Одно деление часа 360° : 12 = 30°. ${Math.min(h, 12 - h)} делений → ${ans}°.`, `Each hour mark is 360° ÷ 12 = 30°. ${Math.min(h, 12 - h)} marks → ${ans}°.`) };
});

gen('m5-shapes', 'easy', 'application', 5, (r) => {
  const a = ri(r, 2, 9); const ans = a ** 3;
  return { q: L(`Қыры ${a} см кубтың көлемі неше см³?`, `Найдите объём куба с ребром ${a} см (в см³).`, `Find the volume of a cube with edge ${a} cm (in cm³).`), o: opts(ans, [a * a, 6 * a * a, 3 * a], r), e: L(`V = a³ = ${a}³ = ${ans} см³.`, `V = a³ = ${a}³ = ${ans} см³.`, `V = a³ = ${a}³ = ${ans} cm³.`) };
});
gen('m5-shapes', 'medium', 'application', 5, (r) => {
  const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 2, 9); const ans = a * b * c;
  return { q: L(`Өлшемдері ${a} см, ${b} см және ${c} см тікбұрышты параллелепипедтің көлемін тап (см³).`, `Найдите объём прямоугольного параллелепипеда с измерениями ${a} см, ${b} см и ${c} см (см³).`, `Find the volume of a cuboid measuring ${a} cm × ${b} cm × ${c} cm (cm³).`), o: opts(ans, [a + b + c, 2 * (a * b + b * c + a * c), a * b], r), e: L(`V = abc = ${a} · ${b} · ${c} = ${ans} см³.`, `V = abc = ${a} · ${b} · ${c} = ${ans} см³.`, `V = abc = ${a} × ${b} × ${c} = ${ans} cm³.`) };
});
gen('m5-shapes', 'easy', 'knowledge', 5, (r, i) => {
  const items = [
    [L('Кубтың неше қыры бар?', 'Сколько рёбер у куба?', 'How many edges does a cube have?'), 12, [6, 8, 4]],
    [L('Кубтың неше төбесі бар?', 'Сколько вершин у куба?', 'How many vertices does a cube have?'), 8, [6, 12, 4]],
    [L('Кубтың неше беті (жағы) бар?', 'Сколько граней у куба?', 'How many faces does a cube have?'), 6, [8, 12, 4]],
    [L('Үшбұрыштың неше төбесі бар?', 'Сколько вершин у треугольника?', 'How many vertices does a triangle have?'), 3, [4, 2, 6]],
    [L('Тікбұрышты параллелепипедтің неше беті бар?', 'Сколько граней у прямоугольного параллелепипеда?', 'How many faces does a cuboid have?'), 6, [4, 8, 12]],
  ][i % 5];
  return { q: items[0], o: opts(items[1], items[2], r), e: L(`Дұрыс жауап: ${items[1]}. 3D геометрия зертханасында фигураны айналдырып санап көр.`, `Правильный ответ: ${items[1]}. Проверь, повернув фигуру в 3D-лаборатории геометрии.`, `The answer is ${items[1]}. Rotate the shape in the 3D Geometry Explorer and count.`) };
});

gen('m5-area', 'easy', 'application', 5, (r) => {
  const a = ri(r, 3, 25), b = ri(r, 2, 15); if (a === b) return null;
  return { q: L(`Ұзындығы ${a} см, ені ${b} см тіктөртбұрыштың периметрі неше см?`, `Найдите периметр прямоугольника со сторонами ${a} см и ${b} см.`, `Find the perimeter of a ${a} cm by ${b} cm rectangle.`), o: opts(2 * (a + b), [a * b, a + b, 4 * a], r), e: L(`P = 2(a + b) = 2 · (${a} + ${b}) = ${2 * (a + b)} см.`, `P = 2(a + b) = 2 · (${a} + ${b}) = ${2 * (a + b)} см.`, `P = 2(a + b) = 2 × (${a} + ${b}) = ${2 * (a + b)} cm.`) };
});
gen('m5-area', 'easy', 'application', 5, (r) => {
  const a = ri(r, 3, 20), b = ri(r, 2, 12); if (a === b) return null;
  return { q: L(`Қабырғалары ${a} м және ${b} м тіктөртбұрыш пішінді бақтың ауданы неше м²?`, `Найдите площадь прямоугольного сада со сторонами ${a} м и ${b} м (м²).`, `Find the area of a rectangular garden ${a} m by ${b} m (m²).`), o: opts(a * b, [2 * (a + b), a + b, a * a], r), e: L(`S = a · b = ${a} · ${b} = ${a * b} м².`, `S = a · b = ${a} · ${b} = ${a * b} м².`, `A = a × b = ${a} × ${b} = ${a * b} m².`) };
});
gen('m5-area', 'medium', 'logic', 5, (r) => {
  const p = 4 * ri(r, 3, 15); const s = p / 4;
  return { q: L(`Шаршының периметрі ${p} см. Оның ауданы неше см²?`, `Периметр квадрата ${p} см. Найдите его площадь (см²).`, `A square has perimeter ${p} cm. Find its area (cm²).`), o: opts(s * s, [p * p / 4, p, s * 4], r), e: L(`Қабырғасы ${p} : 4 = ${s} см; S = ${s}² = ${s * s} см².`, `Сторона ${p} : 4 = ${s} см; S = ${s}² = ${s * s} см².`, `Side = ${p} ÷ 4 = ${s} cm; area = ${s}² = ${s * s} cm².`) };
});

gen('m5-data', 'easy', 'application', 5, (r) => {
  const xs = Array.from({ length: 4 }, () => ri(r, 2, 10)); const sum = xs.reduce((a, b) => a + b, 0); if (sum % 4) return null;
  return { q: L(`Оқушы төрт тесттен ${xs.join(', ')} ұпай алды. Арифметикалық ортасы қанша?`, `Ученик получил за четыре теста ${xs.join(', ')} баллов. Найдите среднее арифметическое.`, `A student scored ${xs.join(', ')} on four tests. Find the mean.`), o: opts(sum / 4, [sum, Math.max(...xs), Math.max(...xs) - Math.min(...xs)], r), e: L(`(${xs.join(' + ')}) : 4 = ${sum} : 4 = ${sum / 4}.`, `(${xs.join(' + ')}) : 4 = ${sum} : 4 = ${sum / 4}.`, `(${xs.join(' + ')}) ÷ 4 = ${sum} ÷ 4 = ${sum / 4}.`) };
});
gen('m5-data', 'easy', 'understanding', 5, (r) => {
  const days = [L('дүйсенбі', 'понедельник', 'Monday'), L('сейсенбі', 'вторник', 'Tuesday'), L('сәрсенбі', 'среда', 'Wednesday'), L('бейсенбі', 'четверг', 'Thursday')];
  const v = days.map(() => ri(r, 10, 40)); if (new Set(v).size < 4) return null; const k = v.indexOf(Math.max(...v));
  const row = (li) => days.map((d, i) => `${d[li]} — ${v[i]}`).join(', ');
  return { q: L(`Кітапханаға келген оқушылар: ${row(0)}. Қай күні ең көп оқушы келді?`, `Посетители библиотеки: ${row(1)}. В какой день пришло больше всего учеников?`, `Library visitors: ${row(2)}. On which day did the most students come?`), o: [days[k], ...days.filter((_, i) => i !== k)], e: L(`Ең үлкен сан — ${v[k]} (${days[k][0]}).`, `Наибольшее число — ${v[k]} (${days[k][1]}).`, `The largest number is ${v[k]} (${days[k][2]}).`) };
});
gen('m5-data', 'medium', 'application', 5, (r) => {
  const xs = Array.from({ length: 5 }, () => ri(r, 1, 30)); const range = Math.max(...xs) - Math.min(...xs); if (!range) return null;
  return { q: L(`${xs.join(', ')} сандарының құлашын (ең үлкені мен ең кішісінің айырмасын) тап.`, `Найдите размах ряда ${xs.join(', ')} (разность наибольшего и наименьшего).`, `Find the range of ${xs.join(', ')} (largest minus smallest).`), fill: [range], e: L(`${Math.max(...xs)} − ${Math.min(...xs)} = ${range}.`, `${Math.max(...xs)} − ${Math.min(...xs)} = ${range}.`, `${Math.max(...xs)} − ${Math.min(...xs)} = ${range}.`) };
});

gen('m5-logic', 'medium', 'logic', 5, (r) => {
  const a = ri(r, 1, 9), d = ri(r, 2, 9); const seq = [0, 1, 2, 3].map((i) => a + i * d);
  return { q: L(`Заңдылықты тап: ${seq.join(', ')}, … Келесі сан қандай?`, `Найдите закономерность: ${seq.join(', ')}, … Какое число следующее?`, `Find the pattern: ${seq.join(', ')}, … What comes next?`), fill: [a + 4 * d], e: L(`Әр сан алдыңғысынан ${d}-ге артық: ${seq[3]} + ${d} = ${a + 4 * d}.`, `Каждое число на ${d} больше предыдущего: ${seq[3]} + ${d} = ${a + 4 * d}.`, `Each number is ${d} more than the one before: ${seq[3]} + ${d} = ${a + 4 * d}.`) };
});
gen('m5-logic', 'medium', 'logic', 5, (r) => {
  const a = ri(r, 1, 4), q = ri(r, 2, 3); const seq = [0, 1, 2, 3].map((i) => a * q ** i);
  return { q: L(`${seq.join(', ')}, … тізбегінің келесі мүшесін тап.`, `Продолжите ряд: ${seq.join(', ')}, …`, `Continue the sequence: ${seq.join(', ')}, …`), fill: [a * q ** 4], e: L(`Әр сан алдыңғысынан ${q} есе үлкен: ${seq[3]} · ${q} = ${a * q ** 4}.`, `Каждое число в ${q} раза больше предыдущего: ${seq[3]} · ${q} = ${a * q ** 4}.`, `Each number is ${q} times the previous one: ${seq[3]} × ${q} = ${a * q ** 4}.`) };
});
gen('m5-logic', 'hard', 'logic', 5, (r) => {
  const kids = ri(r, 3, 6); const ans = (kids * (kids - 1)) / 2;
  return { q: L(`${kids} дос кездескенде әрқайсысы қалғандарымен бір реттен қол алысты. Барлығы неше рет қол алысты?`, `${kids} друзей при встрече пожали друг другу руки (каждый с каждым по разу). Сколько всего было рукопожатий?`, `${kids} friends meet and each shakes hands once with every other. How many handshakes are there?`), o: opts(ans, [kids * (kids - 1), kids * kids, kids], r), e: L(`Әрқайсысы ${kids - 1} адаммен қол алысады, бірақ әр қол алысу екі рет саналады: ${kids} · ${kids - 1} : 2 = ${ans}.`, `Каждый пожимает руку ${kids - 1} людям, но каждое рукопожатие посчитано дважды: ${kids} · ${kids - 1} : 2 = ${ans}.`, `Each person shakes ${kids - 1} hands, but every handshake is counted twice: ${kids} × ${kids - 1} ÷ 2 = ${ans}.`) };
});

export const grade5 = questions.length;
await (await import('./math2.mjs')).more(gen, { L, opts, dec, num, fr, gcd, ri, pick });
