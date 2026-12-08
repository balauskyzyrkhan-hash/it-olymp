// Content of the interactive activities. Written for IT OLYMP; teachers can review and extend it.
import type { Tri } from '../labs/engine';
const L = (kz: string, ru: string, en: string): Tri => ({ kz, ru, en });

// ------------------------------------------------------------------ WORD POWER (English vocabulary)
export interface Word { w: string; grade: number; pic: string; kz: string; ru: string; def: string; ex: string; syn?: string }
export const words: Word[] = [
  { w: 'habitat', grade: 5, pic: '🏞️', kz: 'мекендейтін орта', ru: 'среда обитания', def: 'the natural home of an animal or plant', ex: 'The desert is the habitat of the camel.' },
  { w: 'brave', grade: 5, pic: '🦁', kz: 'батыл', ru: 'смелый', def: 'not afraid of danger', ex: 'The brave girl saved the kitten.', syn: 'bold, courageous' },
  { w: 'library', grade: 5, pic: '📚', kz: 'кітапхана', ru: 'библиотека', def: 'a place where you can borrow books', ex: 'I go to the library every Friday.' },
  { w: 'healthy', grade: 5, pic: '🥦', kz: 'пайдалы, сау', ru: 'здоровый, полезный', def: 'good for your body; not ill', ex: 'Vegetables are healthy food.', syn: 'fit, well' },
  { w: 'neighbour', grade: 5, pic: '🏡', kz: 'көрші', ru: 'сосед', def: 'a person who lives next to you', ex: 'Our neighbour has a big dog.' },
  { w: 'weather', grade: 5, pic: '⛅', kz: 'ауа райы', ru: 'погода', def: 'how hot, cold, wet or windy it is outside', ex: 'The weather is sunny today.' },
  { w: 'journey', grade: 6, pic: '🚂', kz: 'сапар', ru: 'путешествие, поездка', def: 'a trip from one place to another', ex: 'The journey to Almaty took ten hours.', syn: 'trip, voyage' },
  { w: 'invent', grade: 6, pic: '💡', kz: 'ойлап табу', ru: 'изобретать', def: 'to make something completely new', ex: 'Who invented the telephone?', syn: 'create, design' },
  { w: 'polite', grade: 6, pic: '🙇', kz: 'әдепті', ru: 'вежливый', def: 'behaving well and showing respect', ex: 'It is polite to say “thank you”.', syn: 'courteous' },
  { w: 'crowded', grade: 6, pic: '👥', kz: 'адам көп, лық толы', ru: 'многолюдный', def: 'full of people', ex: 'The bus was very crowded this morning.', syn: 'packed, busy' },
  { w: 'improve', grade: 6, pic: '📈', kz: 'жақсарту', ru: 'улучшать', def: 'to become or make something better', ex: 'Reading every day will improve your English.', syn: 'get better' },
  { w: 'protect', grade: 6, pic: '🛡️', kz: 'қорғау', ru: 'защищать', def: 'to keep someone or something safe', ex: 'We must protect rare animals.', syn: 'guard, defend' },
  { w: 'achievement', grade: 7, pic: '🏅', kz: 'жетістік', ru: 'достижение', def: 'something good that you succeed in doing', ex: 'Winning the olympiad was her greatest achievement.', syn: 'success, accomplishment' },
  { w: 'environment', grade: 7, pic: '🌍', kz: 'қоршаған орта', ru: 'окружающая среда', def: 'the air, water and land where people, animals and plants live', ex: 'Plastic bags harm the environment.' },
  { w: 'reliable', grade: 7, pic: '🤝', kz: 'сенімді', ru: 'надёжный', def: 'that you can trust', ex: 'He is a reliable friend who always helps.', syn: 'dependable, trustworthy' },
  { w: 'curious', grade: 7, pic: '🔍', kz: 'әуесқой, білуге құмар', ru: 'любознательный', def: 'wanting to know or learn about something', ex: 'Curious students ask a lot of questions.', syn: 'inquisitive' },
  { w: 'previous', grade: 7, pic: '⏮️', kz: 'алдыңғы', ru: 'предыдущий', def: 'happening or existing before', ex: 'We revised the previous lesson.', syn: 'earlier, former' },
  { w: 'decrease', grade: 7, pic: '📉', kz: 'азаю, азайту', ru: 'уменьшаться', def: 'to become smaller in number or amount', ex: 'The number of tigers decreased.', syn: 'fall, drop' },
  { w: 'consequence', grade: 8, pic: '➡️', kz: 'салдар', ru: 'последствие', def: 'a result of an action or situation', ex: 'Pollution has serious consequences for our health.', syn: 'result, outcome' },
  { w: 'evidence', grade: 8, pic: '🧾', kz: 'дәлел', ru: 'доказательство', def: 'facts that show something is true', ex: 'Scientists found evidence of water on Mars.', syn: 'proof' },
  { w: 'efficient', grade: 8, pic: '⚙️', kz: 'тиімді', ru: 'эффективный, экономичный', def: 'working well without wasting time or energy', ex: 'LED lamps are more efficient than old bulbs.', syn: 'effective, productive' },
  { w: 'persuade', grade: 8, pic: '🗣️', kz: 'көндіру, сендіру', ru: 'убеждать', def: 'to make someone agree to do or believe something', ex: 'She persuaded her parents to buy a telescope.', syn: 'convince' },
  { w: 'ancient', grade: 8, pic: '🏺', kz: 'ежелгі', ru: 'древний', def: 'very old; from a long time ago', ex: 'Archaeologists studied the ancient city.', syn: 'old, early' },
  { w: 'opportunity', grade: 8, pic: '🚪', kz: 'мүмкіндік', ru: 'возможность', def: 'a chance to do something', ex: 'The exchange programme is a great opportunity.', syn: 'chance' },
  { w: 'sustainable', grade: 9, pic: '♻️', kz: 'тұрақты, табиғатқа зиянсыз', ru: 'устойчивый, экологичный', def: 'able to continue without harming the environment', ex: 'Solar power is a sustainable source of energy.' },
  { w: 'contribute', grade: 9, pic: '🧩', kz: 'үлес қосу', ru: 'вносить вклад', def: 'to give something to help achieve a result', ex: 'Everyone contributed to the class project.', syn: 'add, give' },
  { w: 'significant', grade: 9, pic: '❗', kz: 'маңызды, елеулі', ru: 'значительный', def: 'important or large enough to be noticed', ex: 'There was a significant rise in temperature.', syn: 'important, considerable' },
  { w: 'reluctant', grade: 9, pic: '😕', kz: 'құлықсыз', ru: 'неохотный', def: 'not wanting to do something', ex: 'He was reluctant to speak in front of the class.', syn: 'unwilling' },
  { w: 'thorough', grade: 9, pic: '🔎', kz: 'мұқият, жан-жақты', ru: 'тщательный', def: 'careful and complete, with every detail checked', ex: 'The teacher gave a thorough explanation.', syn: 'careful, detailed' },
  { w: 'abundant', grade: 9, pic: '🌾', kz: 'мол, көп', ru: 'обильный', def: 'existing in large amounts', ex: 'Kazakhstan has abundant natural resources.', syn: 'plentiful' },
];

// ------------------------------------------------------------------ SENTENCE CONSTRUCTOR
/** each sentence: words in the right order (+ accepted alternatives) */
export interface Sentence { grade: number; words: string[]; alt?: string[][]; hint: Tri }
export const sentencesEn: Sentence[] = [
  { grade: 5, words: ['My', 'sister', 'goes', 'to', 'school', 'by', 'bus.'], hint: L('Present Simple: she/he + -s', 'Present Simple: she/he + -s', 'Present Simple: he/she + -s') },
  { grade: 5, words: ['There', 'are', 'two', 'cats', 'in', 'the', 'garden.'], hint: L('There are + көпше түр', 'There are + множественное число', 'There are + plural') },
  { grade: 5, words: ['They', 'are', 'playing', 'football', 'now.'], alt: [['Now', 'they', 'are', 'playing', 'football.']], hint: L('Present Continuous: am/is/are + -ing', 'Present Continuous: am/is/are + -ing', 'Present Continuous: am/is/are + -ing') },
  { grade: 6, words: ['We', 'visited', 'our', 'grandparents', 'last', 'summer.'], alt: [['Last', 'summer', 'we', 'visited', 'our', 'grandparents.']], hint: L('Past Simple', 'Past Simple', 'Past Simple') },
  { grade: 6, words: ['Is', 'your', 'brother', 'taller', 'than', 'you?'], hint: L('Салыстырмалы шырай + than', 'Сравнительная степень + than', 'Comparative + than') },
  { grade: 6, words: ['You', 'should', 'drink', 'more', 'water.'], hint: L('should + етістіктің бастапқы түрі', 'should + глагол без to', 'should + base verb') },
  { grade: 7, words: ['I', 'have', 'never', 'been', 'to', 'London.'], hint: L('Present Perfect: have + never + V3', 'Present Perfect: have + never + V3', 'Present Perfect: have + never + past participle') },
  { grade: 7, words: ['If', 'it', 'rains,', 'we', 'will', 'stay', 'at', 'home.'], hint: L('First Conditional', 'First Conditional', 'First Conditional') },
  { grade: 7, words: ['This', 'bridge', 'was', 'built', 'in', '1990.'], hint: L('Ырықсыз етіс: was + V3', 'Пассив: was + V3', 'Passive: was + past participle') },
  { grade: 8, words: ['She', 'has', 'been', 'learning', 'English', 'for', 'five', 'years.'], hint: L('Present Perfect Continuous + for', 'Present Perfect Continuous + for', 'Present Perfect Continuous + for') },
  { grade: 8, words: ['He', 'said', 'that', 'he', 'was', 'tired.'], hint: L('Төлеу сөз: am → was', 'Косвенная речь: am → was', 'Reported speech: am → was') },
  { grade: 8, words: ['If', 'I', 'had', 'more', 'time,', 'I', 'would', 'learn', 'Chinese.'], hint: L('Second Conditional', 'Second Conditional', 'Second Conditional') },
  { grade: 9, words: ['Never', 'have', 'I', 'seen', 'such', 'a', 'beautiful', 'sunset.'], hint: L('Инверсия: Never + have + I', 'Инверсия: Never + have + I', 'Inversion: Never + have + I') },
  { grade: 9, words: ['You', 'should', 'have', 'told', 'me', 'the', 'truth.'], hint: L('should have + V3 — өкініш', 'should have + V3 — упрёк, сожаление', 'should have + past participle — regret') },
  { grade: 9, words: ['The', 'book', 'which', 'you', 'gave', 'me', 'is', 'fascinating.'], hint: L('Анықтауыш бағыныңқы: which', 'Определительное придаточное: which', 'Relative clause with which') },
];

export const sentencesKz: Sentence[] = [
  { grade: 5, words: ['Мен', 'күнде', 'мектепке', 'барамын.'], alt: [['Күнде', 'мен', 'мектепке', 'барамын.']], hint: L('Бастауыш басында, баяндауыш соңында тұрады.', 'Подлежащее в начале, сказуемое в конце.', 'Subject first, predicate last.') },
  { grade: 5, words: ['Балалар', 'аулада', 'доп', 'ойнап', 'жүр.'], hint: L('Баяндауыш — «ойнап жүр».', 'Сказуемое — «ойнап жүр».', 'The predicate is “ойнап жүр”.') },
  { grade: 5, words: ['Бүгін', 'ауа', 'райы', 'өте', 'жақсы.'], alt: [['Ауа', 'райы', 'бүгін', 'өте', 'жақсы.']], hint: L('«Ауа райы» — бір ұғым.', '«Ауа райы» — одно понятие.', '“Ауа райы” (weather) is one idea.') },
  { grade: 6, words: ['Әжем', 'бізге', 'қызық', 'ертегі', 'айтып', 'берді.'], hint: L('Анықтауыш анықталатын сөзінің алдында тұрады: қызық ертегі.', 'Определение стоит перед определяемым словом: қызық ертегі.', 'The adjective comes before its noun: қызық ертегі.') },
  { grade: 6, words: ['Күз', 'келгенде', 'құстар', 'жылы', 'жаққа', 'ұшады.'], alt: [['Құстар', 'күз', 'келгенде', 'жылы', 'жаққа', 'ұшады.']], hint: L('Мезгіл пысықтауышы сөйлемнің басында тұруы мүмкін.', 'Обстоятельство времени может стоять в начале.', 'A time phrase may start the sentence.') },
  { grade: 6, words: ['Асқар', 'досына', 'ұзақ', 'хат', 'жазды.'], hint: L('Кімге? — досына; не? — хат.', 'Кому? — досына; что? — хат.', 'To whom? — досына; what? — хат.') },
  { grade: 7, words: ['Мұғалім', 'оқушыларға', 'жаңа', 'тақырыпты', 'түсіндірді.'], hint: L('Толықтауыштар баяндауыштың алдында.', 'Дополнения стоят перед сказуемым.', 'Objects come before the predicate.') },
  { grade: 7, words: ['Біздің', 'сынып', 'ертең', 'мұражайға', 'барады.'], alt: [['Ертең', 'біздің', 'сынып', 'мұражайға', 'барады.']], hint: L('«Біздің сынып» — бастауыш тобы.', '«Біздің сынып» — группа подлежащего.', '“Біздің сынып” is the subject group.') },
  { grade: 8, words: ['Көктемде', 'дала', 'гүлдері', 'жайқалып', 'өседі.'], alt: [['Дала', 'гүлдері', 'көктемде', 'жайқалып', 'өседі.']], hint: L('Қалай? — жайқалып (амал пысықтауыш).', 'Как? — жайқалып (обстоятельство образа действия).', 'How? — жайқалып (manner).') },
  { grade: 8, words: ['Ағам', 'Астанадағы', 'университетте', 'оқиды.'], hint: L('Астанадағы — анықтауыш.', 'Астанадағы — определение.', 'Астанадағы is an attribute.') },
  { grade: 9, words: ['Кітап', 'оқыған', 'адамның', 'ой-өрісі', 'кең', 'болады.'], hint: L('Есімшелі тіркес: кітап оқыған адам.', 'Причастный оборот: кітап оқыған адам.', 'Participle phrase: кітап оқыған адам.') },
  { grade: 9, words: ['Жаңбыр', 'жауғандықтан,', 'біз', 'сыртқа', 'шықпадық.'], hint: L('Себеп бағыныңқы бірінші тұрады.', 'Придаточное причины стоит первым.', 'The reason clause comes first.') },
];

// ------------------------------------------------------------------ WORD STRUCTURE (Kazakh)
export type MorphType = 'root' | 'suffix' | 'plural' | 'possessive' | 'case' | 'personal';
export interface Parsed { word: string; parts: [string, MorphType][]; grade: number }
export const parsedWords: Parsed[] = [
  { grade: 5, word: 'достар', parts: [['дос', 'root'], ['тар', 'plural']] },
  { grade: 5, word: 'балықшы', parts: [['балық', 'root'], ['шы', 'suffix']] },
  { grade: 5, word: 'үйлерде', parts: [['үй', 'root'], ['лер', 'plural'], ['де', 'case']] },
  { grade: 6, word: 'жұмысшылар', parts: [['жұмыс', 'root'], ['шы', 'suffix'], ['лар', 'plural']] },
  { grade: 6, word: 'гүлзарлар', parts: [['гүл', 'root'], ['зар', 'suffix'], ['лар', 'plural']] },
  { grade: 6, word: 'достықтың', parts: [['дос', 'root'], ['тық', 'suffix'], ['тың', 'case']] },
  { grade: 6, word: 'малшылар', parts: [['мал', 'root'], ['шы', 'suffix'], ['лар', 'plural']] },
  { grade: 7, word: 'ауылдағылар', parts: [['ауыл', 'root'], ['да', 'case'], ['ғы', 'suffix'], ['лар', 'plural']] },
  { grade: 7, word: 'бақшадағы', parts: [['бақша', 'root'], ['да', 'case'], ['ғы', 'suffix']] },
  { grade: 7, word: 'әншілердің', parts: [['ән', 'root'], ['ші', 'suffix'], ['лер', 'plural'], ['дің', 'case']] },
  { grade: 7, word: 'егіншілер', parts: [['егін', 'root'], ['ші', 'suffix'], ['лер', 'plural']] },
  { grade: 8, word: 'үйлерімізде', parts: [['үй', 'root'], ['лер', 'plural'], ['іміз', 'possessive'], ['де', 'case']] },
  { grade: 8, word: 'достарымызбен', parts: [['дос', 'root'], ['тар', 'plural'], ['ымыз', 'possessive'], ['бен', 'case']] },
  { grade: 8, word: 'сабақтарымызды', parts: [['сабақ', 'root'], ['тар', 'plural'], ['ымыз', 'possessive'], ['ды', 'case']] },
  { grade: 8, word: 'қалалықтар', parts: [['қала', 'root'], ['лық', 'suffix'], ['тар', 'plural']] },
  { grade: 9, word: 'жолаушыларға', parts: [['жол', 'root'], ['аушы', 'suffix'], ['лар', 'plural'], ['ға', 'case']] },
  { grade: 9, word: 'балықшымын', parts: [['балық', 'root'], ['шы', 'suffix'], ['мын', 'personal']] },
  { grade: 9, word: 'балаларымызға', parts: [['бала', 'root'], ['лар', 'plural'], ['ымыз', 'possessive'], ['ға', 'case']] },
];
export const morphName: Record<MorphType, Tri> = {
  root: L('түбір', 'корень', 'root'),
  suffix: L('жұрнақ', 'суффикс (жұрнақ)', 'suffix (жұрнақ)'),
  plural: L('көптік жалғау', 'окончание множественного числа', 'plural ending'),
  possessive: L('тәуелдік жалғау', 'притяжательное окончание', 'possessive ending'),
  case: L('септік жалғау', 'падежное окончание', 'case ending'),
  personal: L('жіктік жалғау', 'личное окончание', 'personal ending'),
};
export const morphColor: Record<MorphType, string> = { root: '#7558DB', suffix: '#1FA79A', plural: '#FFB84D', possessive: '#FF8295', case: '#62B9F4', personal: '#D4A23A' };

// ------------------------------------------------------------------ HISTORY TIMELINE
export type Era = 'ancient' | 'medieval' | 'khanate' | 'modern' | 'soviet' | 'contemporary';
export interface HEvent { year: number; label: string; era: Era; title: Tri; text: Tri }
export const events: HEvent[] = [
  { year: -3500, label: 'б.з.б. IV мың ж.', era: 'ancient', title: L('Ботай мәдениеті', 'Ботайская культура', 'Botai culture'), text: L('Солтүстік Қазақстандағы энеолит қонысы. Мұнда жылқыны ерте қолға үйрету іздері табылған.', 'Энеолитическое поселение в Северном Казахстане. Здесь найдены следы раннего одомашнивания лошади.', 'An Eneolithic settlement in North Kazakhstan with evidence of early horse domestication.') },
  { year: -1700, label: 'б.з.б. XVII ғ.', era: 'ancient', title: L('Андронов мәдениеті', 'Андроновская культура', 'Andronovo culture'), text: L('Қола дәуірінің мәдениеті: мыс пен қалайыдан қола балқытқан, мал өсірген.', 'Культура бронзового века: плавили бронзу из меди и олова, разводили скот.', 'A Bronze Age culture of metal-smelting herders.') },
  { year: -700, label: 'б.з.б. VII ғ.', era: 'ancient', title: L('Сақ тайпалары', 'Сакские племена', 'The Saka'), text: L('Ерте көшпелілер. Есік қорғанынан «Алтын адам» табылған (1969 ж.).', 'Ранние кочевники. В кургане Иссык найден «Золотой человек» (1969 г.).', 'Early nomads; the “Golden Man” was found in the Issyk burial mound in 1969.') },
  { year: -530, label: 'б.з.б. 530 ж.', era: 'ancient', title: L('Тұмар патшайым', 'Царица Томирис', 'Queen Tomyris'), text: L('Геродоттың жазуы бойынша массагет патшайымы Тұмар парсы патшасы Кирдің әскерін жеңген.', 'По Геродоту, царица массагетов Томирис разбила войско персидского царя Кира.', 'According to Herodotus, Queen Tomyris of the Massagetae defeated the army of the Persian king Cyrus.') },
  { year: -200, label: 'б.з.б. II ғ.', era: 'ancient', title: L('Үйсіндер мен қаңлылар', 'Усуни и канглы', 'Wusun and Kangju'), text: L('Жетісуда үйсін, Сырдария бойында қаңлы мемлекеттері өмір сүрген.', 'В Жетысу существовало государство усуней, по Сырдарье — Кангюй.', 'The Wusun state in Zhetysu and the Kangju state along the Syr Darya.') },
  { year: 552, label: '552', era: 'medieval', title: L('Түрік қағанаты', 'Тюркский каганат', 'Turkic Khaganate'), text: L('Бумын қаған құрған ұлы көшпелі мемлекет.', 'Великая кочевая держава, основанная каганом Бумыном.', 'A great nomadic state founded by Bumin Khagan.') },
  { year: 603, label: '603', era: 'medieval', title: L('Батыс Түрік қағанаты', 'Западно-Тюркский каганат', 'Western Turkic Khaganate'), text: L('Қағанат Шығыс және Батыс болып бөлінді; Батыс қағанаттың орталығы Жетісуда болды.', 'Каганат разделился на Восточный и Западный; центр Западного был в Жетысу.', 'The khaganate split in two; the western part was centred in Zhetysu.') },
  { year: 870, label: '870', era: 'medieval', title: L('Әбу Насыр әл-Фараби', 'Абу Наср аль-Фараби', 'Abu Nasr al-Farabi'), text: L('Отырарда (Фараб) туған ұлы ойшыл, «Екінші ұстаз».', 'Великий мыслитель, уроженец Отрара (Фараба), «Второй учитель».', 'The great thinker born in Otrar (Farab), called the “Second Teacher”.') },
  { year: 1219, label: '1219', era: 'medieval', title: L('Отырардың қорғанысы', 'Оборона Отрара', 'Defence of Otrar'), text: L('Моңғол әскеріне қарсы Отырар қаласы шамамен жарты жыл қорғанды.', 'Отрар около полугода оборонялся от монгольского войска.', 'Otrar held out against the Mongol army for about half a year.') },
  { year: 1243, label: '1243', era: 'khanate', title: L('Алтын Орда', 'Золотая Орда', 'Golden Horde'), text: L('Батый хан негізін қалаған Жошы ұлысы.', 'Улус Джучи, основанный ханом Батыем.', 'The Ulus of Jochi founded by Batu Khan.') },
  { year: 1465, label: '1465', era: 'khanate', title: L('Қазақ хандығының құрылуы', 'Образование Казахского ханства', 'Kazakh Khanate founded'), text: L('Керей мен Жәнібек хандар Жетісуда Қазақ хандығының негізін қалады.', 'Ханы Керей и Жанибек основали Казахское ханство в Жетысу.', 'Kerey and Zhanibek founded the Kazakh Khanate in Zhetysu.') },
  { year: 1511, label: '1511', era: 'khanate', title: L('Қасым хан', 'Касым хан', 'Kasym Khan'), text: L('Хандық нығайып, «Қасым ханның қасқа жолы» заңдары қабылданды.', 'Ханство укрепилось, появились законы «Светлый путь Касым хана».', 'The khanate grew strong; the law code “Kasym Khan’s Clear Path” appeared.') },
  { year: 1680, label: '1680', era: 'khanate', title: L('Тәуке хан', 'Тауке хан', 'Tauke Khan'), text: L('«Жеті жарғы» заңдар жинағы жасалды.', 'Создан свод законов «Жеті жарғы».', 'The law code “Zheti Zhargy” was created.') },
  { year: 1723, label: '1723', era: 'khanate', title: L('«Ақтабан шұбырынды»', '«Годы великого бедствия»', 'The “Years of Great Disaster”'), text: L('Жоңғар шапқыншылығы салдарынан халық ауыр нәубетке ұшырады.', 'Из-за джунгарского нашествия народ пережил тяжёлое бедствие.', 'The Dzungar invasion brought great suffering to the people.') },
  { year: 1729, label: '1729', era: 'khanate', title: L('Аңырақай шайқасы', 'Анракайская битва', 'Battle of Anyrakay'), text: L('Біріккен қазақ әскері жоңғарларды жеңді.', 'Объединённое казахское войско разбило джунгар.', 'The united Kazakh army defeated the Dzungars.') },
  { year: 1731, label: '1731', era: 'modern', title: L('Кіші жүздің протектораты', 'Протекторат над Младшим жузом', 'Junior Zhuz protectorate'), text: L('Әбілқайыр хан Ресей империясының қамқорлығын қабылдады.', 'Хан Абулхаир принял покровительство Российской империи.', 'Abulkhair Khan accepted the protection of the Russian Empire.') },
  { year: 1837, label: '1837–1847', era: 'modern', title: L('Кенесары көтерілісі', 'Восстание Кенесары', 'Kenesary’s uprising'), text: L('Кенесары Қасымұлы бастаған ұлт-азаттық қозғалыс.', 'Национально-освободительное движение под руководством Кенесары Касымулы.', 'A national liberation movement led by Kenesary Kasymuly.') },
  { year: 1916, label: '1916', era: 'modern', title: L('1916 жылғы көтеріліс', 'Восстание 1916 года', 'Uprising of 1916'), text: L('Тыл жұмысына адам алу туралы жарлыққа қарсы ұлт-азаттық көтеріліс.', 'Национально-освободительное восстание против указа о мобилизации на тыловые работы.', 'A national uprising against the decree mobilising men for labour behind the front.') },
  { year: 1917, label: '1917', era: 'modern', title: L('Алаш Орда', 'Алаш-Орда', 'Alash Orda'), text: L('Алаш партиясы жариялаған ұлттық автономия.', 'Национальная автономия, провозглашённая партией Алаш.', 'A national autonomy proclaimed by the Alash party.') },
  { year: 1931, label: '1931–1933', era: 'soviet', title: L('Ашаршылық', 'Голод (Ашаршылык)', 'The Great Famine'), text: L('Күштеп ұжымдастыру кезіндегі жаппай аштық.', 'Массовый голод во время насильственной коллективизации.', 'Mass famine during forced collectivisation.') },
  { year: 1941, label: '1941–1945', era: 'soviet', title: L('Ұлы Отан соғысы', 'Великая Отечественная война', 'The Great Patriotic War'), text: L('Қазақстандықтар майданда және тылда ерлік көрсетті.', 'Казахстанцы проявили героизм на фронте и в тылу.', 'Kazakhstanis showed courage at the front and at home.') },
  { year: 1954, label: '1954', era: 'soviet', title: L('Тың игеру', 'Освоение целины', 'Virgin Lands campaign'), text: L('Солтүстік Қазақстанда миллиондаған гектар жер жыртылды.', 'В Северном Казахстане распахали миллионы гектаров земли.', 'Millions of hectares were ploughed in North Kazakhstan.') },
  { year: 1986, label: '1986', era: 'soviet', title: L('Желтоқсан оқиғасы', 'Декабрьские события', 'December events'), text: L('Алматыда жастардың бейбіт шеруі өтті.', 'В Алматы прошло мирное выступление молодёжи.', 'Young people held a peaceful protest in Almaty.') },
  { year: 1991, label: '16.12.1991', era: 'contemporary', title: L('Тәуелсіздік', 'Независимость', 'Independence'), text: L('Қазақстан Республикасының мемлекеттік тәуелсіздігі туралы Конституциялық заң қабылданды.', 'Принят Конституционный закон о государственной независимости Республики Казахстан.', 'The Constitutional Law on the independence of the Republic of Kazakhstan was adopted.') },
  { year: 1993, label: '1993', era: 'contemporary', title: L('Ұлттық валюта — теңге', 'Национальная валюта — тенге', 'The tenge'), text: L('1993 жылдың 15 қарашасында теңге айналымға енгізілді.', '15 ноября 1993 года введён тенге.', 'The tenge was introduced on 15 November 1993.') },
  { year: 1995, label: '1995', era: 'contemporary', title: L('Конституция', 'Конституция', 'Constitution'), text: L('1995 жылғы 30 тамызда референдумда қабылданды.', 'Принята на референдуме 30 августа 1995 года.', 'Adopted by referendum on 30 August 1995.') },
  { year: 1997, label: '1997', era: 'contemporary', title: L('Жаңа астана', 'Новая столица', 'New capital'), text: L('Елорда Алматыдан Ақмолаға көшірілді, 1998 жылы қала Астана деп аталды.', 'Столица перенесена из Алматы в Акмолу; в 1998 году город назван Астаной.', 'The capital moved from Almaty to Akmola, renamed Astana in 1998.') },
];
export const eraName: Record<Era, Tri> = {
  ancient: L('Ежелгі дәуір', 'Древность', 'Ancient times'), medieval: L('Орта ғасырлар', 'Средние века', 'Middle Ages'), khanate: L('Хандық дәуір', 'Эпоха ханств', 'Age of khanates'),
  modern: L('Жаңа заман', 'Новое время', 'Modern era'), soviet: L('Кеңестік кезең', 'Советский период', 'Soviet period'), contemporary: L('Тәуелсіз Қазақстан', 'Независимый Казахстан', 'Independent Kazakhstan'),
};
export const eraColor: Record<Era, string> = { ancient: '#B5793A', medieval: '#2E4A8F', khanate: '#D49A2A', modern: '#8E4F3A', soviet: '#C0392B', contemporary: '#1FA79A' };
