// Catalogue of interactive labs (no Three.js import here, so it can be used on any page).
import type { Tri } from './engine';

export type BioLabId = 'animal-cell' | 'plant-cell' | 'heart' | 'skeleton' | 'brain' | 'body' | 'plant' | 'ecosystem';
export type MathToolId = 'geometry' | 'fractions' | 'graphs';

export interface LabInfo<T extends string> { id: T; title: Tri; text: Tri; grades: number[]; topics: string[]; color: string; emoji: string }

const L = (kz: string, ru: string, en: string): Tri => ({ kz, ru, en });

export const bioLabs: LabInfo<BioLabId>[] = [
  { id: 'animal-cell', emoji: '🧫', color: '#62B9F4', grades: [6, 9], topics: ['b6-cell', 'b6-animalcell', 'b6-org', 'b9-cellbio'],
    title: L('Жануар жасушасы', 'Животная клетка', 'Animal cell'), text: L('Ядро, митохондрия, ЭПТ, Гольджи кешені және басқа органоидтарды айналдырып қараңыз.', 'Вращайте клетку и изучайте ядро, митохондрии, ЭПС, комплекс Гольджи и другие органоиды.', 'Rotate the cell and explore the nucleus, mitochondria, ER, Golgi and more.') },
  { id: 'plant-cell', emoji: '🌿', color: '#3DBB7A', grades: [6], topics: ['b6-plantcell', 'b6-cell', 'b6-photo', 'b6-org'],
    title: L('Өсімдік жасушасы', 'Растительная клетка', 'Plant cell'), text: L('Жасуша қабырғасы, хлоропластар, орталық вакуоль — жануар жасушасынан айырмашылығын табыңыз.', 'Клеточная стенка, хлоропласты, центральная вакуоль — найдите отличия от животной клетки.', 'Cell wall, chloroplasts and a central vacuole — find the differences from an animal cell.') },
  { id: 'heart', emoji: '❤️', color: '#FF4D5E', grades: [7, 8], topics: ['b7-circ', 'b8-circ'],
    title: L('Адам жүрегі', 'Сердце человека', 'Human heart'), text: L('Төрт камера, қақпақшалар және қанның жүру жолы — қан ағысының анимациясымен.', 'Четыре камеры, клапаны и путь крови — с анимацией кровотока.', 'Four chambers, valves and the path of blood — with a blood-flow animation.') },
  { id: 'skeleton', emoji: '🦴', color: '#C9A86A', grades: [8], topics: ['b8-skel', 'b8-anat', 'b8-muscle'],
    title: L('Адам қаңқасы', 'Скелет человека', 'Human skeleton'), text: L('Негізгі сүйектерді таңдап, атауы мен қызметін біліңіз.', 'Выбирайте кости и узнавайте их названия и функции.', 'Select bones to learn their names and jobs.') },
  { id: 'brain', emoji: '🧠', color: '#7558DB', grades: [8], topics: ['b8-nerv', 'b8-senses'],
    title: L('Адам миы', 'Головной мозг', 'Human brain'), text: L('Ми бөліктері мен олардың қызметтері: ойлау, көру, есту, тепе-теңдік.', 'Отделы мозга и их функции: мышление, зрение, слух, равновесие.', 'Brain regions and what they do: thinking, sight, hearing, balance.') },
  { id: 'body', emoji: '🧍', color: '#FFB84D', grades: [7, 8], topics: ['b7-human', 'b7-digest', 'b7-resp', 'b7-circ', 'b8-anat', 'b8-digest', 'b8-resp', 'b8-nerv'],
    title: L('Адам ағзасы жүйелері', 'Системы органов человека', 'Human body systems'), text: L('Ас қорыту, тыныс алу, қанайналым және жүйке жүйелерін қосып-өшіріп зерттеңіз.', 'Включайте и выключайте пищеварительную, дыхательную, кровеносную и нервную системы.', 'Switch the digestive, respiratory, circulatory and nervous systems on and off.') },
  { id: 'plant', emoji: '🌻', color: '#48C9B0', grades: [5, 6, 7], topics: ['b5-plants', 'b6-plantstr', 'b6-organs', 'b6-photo', 'b7-plants'],
    title: L('Гүлді өсімдік', 'Цветковое растение', 'Flowering plant'), text: L('Тамыр, сабақ, жапырақ, гүл, жеміс және бүршік — әр мүшенің қызметі.', 'Корень, стебель, лист, цветок, плод и почка — функции каждого органа.', 'Root, stem, leaf, flower, fruit and bud — the job of each organ.') },
  { id: 'ecosystem', emoji: '🦊', color: '#86B83C', grades: [5, 7, 9], topics: ['b5-habitats', 'b5-eco', 'b7-eco', 'b9-ecol', 'b9-ecosys', 'b9-food', 'b9-biodiv'],
    title: L('Дала экожүйесі', 'Степная экосистема', 'Steppe ecosystem'), text: L('Ағзаны таңдап, оның қорегін және кімге қорек болатынын — қоректік тізбекті көріңіз.', 'Выберите организм и посмотрите, чем он питается и кто питается им, — пищевые цепи.', 'Pick an organism to see what it eats and what eats it — food chains.') },
];

export const mathTools: LabInfo<MathToolId>[] = [
  { id: 'geometry', emoji: '🧊', color: '#7558DB', grades: [5, 6, 7, 8, 9], topics: ['m5-shapes', 'm5-area', 'm6-geom', 'm7-geom', 'm8-quad', 'm9-circle'],
    title: L('3D геометрия зертханасы', '3D-лаборатория геометрии', '3D Geometry Explorer'), text: L('Куб, шар, цилиндр, конус, призма, пирамида: өлшемдерін өзгертіп, көлем мен бет ауданын бірден есептеңіз.', 'Куб, шар, цилиндр, конус, призма, пирамида: меняйте размеры и сразу считайте объём и площадь поверхности.', 'Cube, sphere, cylinder, cone, prism, pyramid: change sizes and see volume and surface area instantly.') },
  { id: 'fractions', emoji: '🍕', color: '#FFB84D', grades: [5, 6], topics: ['m5-frac', 'm5-dec', 'm6-fracops', 'm6-rational'],
    title: L('Бөлшектер визуализаторы', 'Визуализатор дробей', 'Fraction Visualizer'), text: L('Екі бөлшекті салыстырыңыз, қосыңыз, ондық бөлшекке және пайызға айналдырыңыз.', 'Сравнивайте и складывайте дроби, переводите их в десятичные и проценты.', 'Compare and add fractions, convert them to decimals and percentages.') },
  { id: 'graphs', emoji: '📈', color: '#62B9F4', grades: [6, 7, 8, 9], topics: ['m6-coord', 'm7-func', 'm7-graphs', 'm8-funcs', 'm9-quadfunc'],
    title: L('Графиктер зерттеушісі', 'Исследователь графиков', 'Graph Explorer'), text: L('y = kx + b және y = ax² + bx + c графиктері: коэффициенттерді жылжытып, өзгерісті бақылаңыз.', 'Графики y = kx + b и y = ax² + bx + c: двигайте коэффициенты и наблюдайте изменения.', 'Graphs of y = kx + b and y = ax² + bx + c: move the coefficients and watch what changes.') },
];

export const labsForTopic = (code?: string | null) => (code
  ? [...bioLabs.filter((l) => l.topics.includes(code)).map((l) => ({ ...l, href: `/labs/bio/${l.id}` })),
    ...mathTools.filter((l) => l.topics.includes(code)).map((l) => ({ ...l, href: `/labs/math/${l.id}` }))]
  : []);
