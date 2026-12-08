import * as THREE from 'three';
import { bumpy, mat, rng, tag, tube, type BuildResult, type LabPart } from './engine';

// ================================================================= ANIMAL CELL
export const animalCellParts: LabPart[] = [
  { id: 'membrane', color: '#62B9F4',
    name: { kz: 'Жасуша мембранасы', ru: 'Клеточная мембрана', en: 'Cell membrane' },
    info: { kz: 'Жасушаны сыртынан қоршайтын жұқа икемді қабық. Қандай заттардың кіріп-шығатынын бақылайды.', ru: 'Тонкая гибкая оболочка снаружи клетки. Регулирует, какие вещества входят в клетку и выходят из неё.', en: 'A thin, flexible layer around the cell. It controls which substances enter and leave.' } },
  { id: 'cytoplasm', color: '#BFEFE6',
    name: { kz: 'Цитоплазма', ru: 'Цитоплазма', en: 'Cytoplasm' },
    info: { kz: 'Жасушаның ішкі сұйық ортасы. Онда органоидтар орналасады және көптеген химиялық реакциялар жүреді.', ru: 'Внутренняя полужидкая среда клетки. В ней находятся органоиды и идут многие химические реакции.', en: 'The jelly-like inside of the cell. Organelles sit in it and many chemical reactions happen here.' } },
  { id: 'nucleus', color: '#7558DB',
    name: { kz: 'Ядро', ru: 'Ядро', en: 'Nucleus' },
    info: { kz: 'Тұқым қуалау ақпараты (ДНҚ) сақталатын орталық. Жасушаның тіршілігін басқарады.', ru: 'Хранит наследственную информацию (ДНК) и управляет жизнедеятельностью клетки.', en: 'Stores the hereditary information (DNA) and controls the life of the cell.' } },
  { id: 'nucleolus', color: '#3A2A8C',
    name: { kz: 'Ядрошық', ru: 'Ядрышко', en: 'Nucleolus' },
    info: { kz: 'Ядро ішіндегі тығыз дене. Мұнда рибосомалардың бөліктері түзіледі.', ru: 'Плотное тельце внутри ядра. Здесь образуются части рибосом.', en: 'A dense body inside the nucleus where parts of ribosomes are made.' } },
  { id: 'mitochondria', color: '#FF8295',
    name: { kz: 'Митохондриялар', ru: 'Митохондрии', en: 'Mitochondria' },
    info: { kz: 'Жасушаның «энергия станциялары». Тыныс алу кезінде қоректік заттардан энергия (АТФ) бөледі.', ru: '«Энергетические станции» клетки. При клеточном дыхании получают из питательных веществ энергию (АТФ).', en: 'The “power stations” of the cell. They release energy (ATP) from food during cellular respiration.' } },
  { id: 'er', color: '#48C9B0',
    name: { kz: 'Эндоплазмалық тор', ru: 'Эндоплазматическая сеть', en: 'Endoplasmic reticulum' },
    info: { kz: 'Ядроның айналасындағы өзекшелер мен қуыстар жүйесі. Түйіршікті ЭПТ-да рибосомалар ақуыз түзеді, заттар жасуша ішінде тасымалданады.', ru: 'Система канальцев и полостей вокруг ядра. На шероховатой ЭПС рибосомы синтезируют белки; по ней вещества перемещаются внутри клетки.', en: 'A network of tubes and sacs around the nucleus. Ribosomes on the rough ER make proteins, and substances travel through it.' } },
  { id: 'golgi', color: '#FFB84D',
    name: { kz: 'Гольджи кешені', ru: 'Комплекс Гольджи', en: 'Golgi apparatus' },
    info: { kz: 'Жалпақ қапшықтардың бумасы. Заттарды «буып-түйіп», жасушаның қажетті жеріне немесе сыртқа жібереді.', ru: 'Стопка плоских мешочков. «Упаковывает» вещества и отправляет их в нужное место клетки или наружу.', en: 'A stack of flat sacs that packages substances and sends them where they are needed or out of the cell.' } },
  { id: 'ribosomes', color: '#292640',
    name: { kz: 'Рибосомалар', ru: 'Рибосомы', en: 'Ribosomes' },
    info: { kz: 'Ең ұсақ органоидтар. Амин қышқылдарынан ақуыз құрастырады.', ru: 'Самые мелкие органоиды. Собирают белки из аминокислот.', en: 'The smallest organelles. They build proteins from amino acids.' } },
  { id: 'lysosomes', color: '#B57EDC',
    name: { kz: 'Лизосомалар', ru: 'Лизосомы', en: 'Lysosomes' },
    info: { kz: 'Ас қорыту ферменттері бар көпіршіктер. Қоректік заттарды және ескірген бөліктерді ыдыратады.', ru: 'Пузырьки с пищеварительными ферментами. Расщепляют питательные вещества и старые части клетки.', en: 'Small sacs of digestive enzymes that break down food particles and worn-out parts.' } },
  { id: 'centrioles', color: '#62B9F4',
    name: { kz: 'Жасуша орталығы (центриольдер)', ru: 'Клеточный центр (центриоли)', en: 'Centrioles' },
    info: { kz: 'Жануар жасушасында болатын екі цилиндр. Жасуша бөлінгенде хромосомаларды ажыратуға қатысады.', ru: 'Два цилиндра в животной клетке. Участвуют в расхождении хромосом при делении клетки.', en: 'A pair of small cylinders in animal cells that help separate chromosomes when the cell divides.' } },
];

function organelleSet(parts: Record<string, THREE.Mesh[]>, root: THREE.Object3D, plant: boolean) {
  const r = rng(plant ? 7 : 3);
  const col = (id: string) => (plant ? plantCellParts : animalCellParts).find((p) => p.id === id)?.color ?? '#999';
  // nucleus with envelope + nucleolus
  const nucPos = plant ? new THREE.Vector3(-0.9, 0.25, 0.4) : new THREE.Vector3(0, 0.05, 0);
  const nucleus = tag(new THREE.Mesh(bumpy(new THREE.SphereGeometry(0.62, 48, 32), 0.025, 5), mat(col('nucleus'), { transparent: true, opacity: 0.75 })), 'nucleus', parts);
  nucleus.position.copy(nucPos); root.add(nucleus);
  if (!plant) {
    const nl = tag(new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 16), mat(col('nucleolus'))), 'nucleolus', parts);
    nl.position.copy(nucPos).add(new THREE.Vector3(0.12, 0.1, 0.15)); root.add(nl);
  }
  // rough ER: wavy ribbons wrapped around the nucleus
  const erMat = mat(col('er'), { side: THREE.DoubleSide });
  for (let k = 0; k < 4; k++) {
    const pts: [number, number, number][] = [];
    const rad = 0.85 + k * 0.12;
    for (let i = 0; i <= 14; i++) {
      const a = -0.4 + i * 0.16 + k * 0.5;
      pts.push([nucPos.x + Math.cos(a) * rad, nucPos.y + Math.sin(i * 1.3) * 0.12 + (k - 1.5) * 0.18, nucPos.z + Math.sin(a) * rad]);
    }
    root.add(tag(new THREE.Mesh(tube(pts, 0.045, 80).geo, erMat), 'er', parts));
  }
  // Golgi: stacked curved discs
  const gMat = mat(col('golgi'), { side: THREE.DoubleSide });
  const gPos = plant ? new THREE.Vector3(0.6, -0.7, 0.6) : new THREE.Vector3(1.25, -0.55, 0.35);
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Mesh(new THREE.TorusGeometry(0.34 - i * 0.03, 0.045, 10, 30, Math.PI * 0.9), gMat);
    g.position.copy(gPos).add(new THREE.Vector3(0, i * 0.11, 0));
    g.rotation.set(Math.PI / 2, 0, 0.6);
    root.add(tag(g, 'golgi', parts));
  }
  // mitochondria: capsules with a stripe pattern
  const mMat = mat(col('mitochondria'));
  const mitoSpots = plant
    ? [[1.4, 0.6, -0.4], [-0.2, -0.9, -0.6], [1.6, -0.2, 0.7]]
    : [[-1.3, 0.6, 0.5], [1.0, 0.9, -0.6], [-0.9, -1.0, -0.4], [0.5, -1.2, 0.8], [-1.5, -0.3, -0.8]];
  for (const [x, y, z] of mitoSpots) {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.38, 8, 16), mMat);
    m.position.set(x, y, z); m.rotation.set(r() * 3, r() * 3, r() * 3);
    root.add(tag(m, 'mitochondria', parts));
    const crista = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 24), mat('#c94a63'));
    crista.position.copy(m.position); crista.rotation.copy(m.rotation);
    root.add(tag(crista, 'mitochondria', parts));
  }
  // ribosomes: many tiny dots, mostly on the ER
  const ribo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), mat(col('ribosomes')), 160);
  const d = new THREE.Object3D();
  for (let i = 0; i < 160; i++) {
    const a = r() * Math.PI * 2, b = (r() - 0.5) * 1.4, rad = 0.85 + r() * 0.5;
    d.position.set(nucPos.x + Math.cos(a) * rad, nucPos.y + b * 0.6, nucPos.z + Math.sin(a) * rad);
    d.updateMatrix(); ribo.setMatrixAt(i, d.matrix);
  }
  root.add(tag(ribo as unknown as THREE.Mesh, 'ribosomes', parts));
}

export function buildAnimalCell(): BuildResult {
  const root = new THREE.Group();
  const parts: Record<string, THREE.Mesh[]> = {};
  const memGeo = bumpy(new THREE.SphereGeometry(2.3, 64, 48), 0.035, 2.2, 2);
  memGeo.scale(1.15, 0.9, 1);
  const membrane = tag(new THREE.Mesh(memGeo, mat('#62B9F4', { transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })), 'membrane', parts);
  root.add(membrane);
  const cyto = tag(new THREE.Mesh(memGeo.clone().scale(0.97, 0.97, 0.97), mat('#BFEFE6', { transparent: true, opacity: 0.12, depthWrite: false })), 'cytoplasm', parts);
  root.add(cyto);
  organelleSet(parts, root, false);
  const lMat = mat('#B57EDC');
  for (const [x, y, z] of [[0.9, 0.2, 1.2], [-0.6, 1.1, -0.9], [1.6, -0.1, -0.7]]) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), lMat); l.position.set(x, y, z); root.add(tag(l, 'lysosomes', parts));
  }
  const cMat = mat('#62B9F4');
  for (let i = 0; i < 2; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 9), cMat);
    c.position.set(-0.75, 0.95, 0.9); if (i) c.rotation.z = Math.PI / 2; root.add(tag(c, 'centrioles', parts));
  }
  return { root, parts, update: (t) => { root.rotation.y = Math.sin(t * 0.2) * 0.05; } };
}

// ================================================================= PLANT CELL
export const plantCellParts: LabPart[] = [
  { id: 'wall', color: '#3DBB7A',
    name: { kz: 'Жасуша қабырғасы', ru: 'Клеточная стенка', en: 'Cell wall' },
    info: { kz: 'Целлюлозадан тұратын берік сыртқы қабат. Жасушаға пішін береді және қорғайды. Жануар жасушасында болмайды.', ru: 'Прочный внешний слой из целлюлозы. Придаёт клетке форму и защищает её. У животной клетки её нет.', en: 'A strong outer layer made of cellulose. It gives the cell its shape and protects it. Animal cells do not have one.' } },
  { id: 'membrane', color: '#62B9F4',
    name: { kz: 'Жасуша мембранасы', ru: 'Клеточная мембрана', en: 'Cell membrane' },
    info: { kz: 'Қабырғаның ішкі жағындағы жұқа қабық. Заттардың жасушаға кіруі мен шығуын реттейді.', ru: 'Тонкая оболочка под клеточной стенкой. Регулирует поступление и выход веществ.', en: 'A thin layer just inside the wall that controls what enters and leaves the cell.' } },
  { id: 'vacuole', color: '#9FD8F5',
    name: { kz: 'Орталық вакуоль', ru: 'Центральная вакуоль', en: 'Central vacuole' },
    info: { kz: 'Жасуша шырыны толтырылған үлкен қуыс. Су мен заттарды сақтайды, жасушаны серпімді етеді.', ru: 'Большая полость с клеточным соком. Запасает воду и вещества, поддерживает упругость клетки.', en: 'A large sac filled with cell sap. It stores water and substances and keeps the cell firm.' } },
  { id: 'chloroplasts', color: '#2E9E4F',
    name: { kz: 'Хлоропластар', ru: 'Хлоропласты', en: 'Chloroplasts' },
    info: { kz: 'Хлорофилі бар жасыл пластидтер. Фотосинтез осында жүреді: жарық энергиясы арқылы глюкоза түзіледі және оттек бөлінеді.', ru: 'Зелёные пластиды с хлорофиллом. Здесь идёт фотосинтез: с помощью энергии света образуется глюкоза и выделяется кислород.', en: 'Green plastids containing chlorophyll. Photosynthesis happens here: light energy is used to make glucose and oxygen is released.' } },
  { id: 'nucleus', color: '#7558DB',
    name: { kz: 'Ядро', ru: 'Ядро', en: 'Nucleus' },
    info: { kz: 'ДНҚ-ны сақтайды және жасушаның жұмысын басқарады. Өсімдік жасушасында көбіне шетке ығысқан.', ru: 'Хранит ДНК и управляет работой клетки. В растительной клетке часто смещено к краю вакуолью.', en: 'Stores DNA and controls the cell. In plant cells it is often pushed to the side by the vacuole.' } },
  { id: 'mitochondria', color: '#FF8295',
    name: { kz: 'Митохондриялар', ru: 'Митохондрии', en: 'Mitochondria' },
    info: { kz: 'Өсімдік жасушасында да болады: тыныс алу арқылы энергия (АТФ) бөледі.', ru: 'Есть и в растительной клетке: при дыхании дают энергию (АТФ).', en: 'Plant cells have them too: they release energy (ATP) by respiration.' } },
  { id: 'er', color: '#48C9B0',
    name: { kz: 'Эндоплазмалық тор', ru: 'Эндоплазматическая сеть', en: 'Endoplasmic reticulum' },
    info: { kz: 'Ақуыздар мен басқа заттарды түзетін және тасымалдайтын өзекшелер жүйесі.', ru: 'Система канальцев, где синтезируются и переносятся белки и другие вещества.', en: 'A network of tubes where proteins and other substances are made and transported.' } },
  { id: 'golgi', color: '#FFB84D',
    name: { kz: 'Гольджи кешені', ru: 'Комплекс Гольджи', en: 'Golgi apparatus' },
    info: { kz: 'Заттарды жинақтап, сұрыптап, жасушаның басқа бөліктеріне жібереді; жасуша қабырғасының заттарын түзуге қатысады.', ru: 'Накапливает, сортирует и отправляет вещества; участвует в образовании веществ клеточной стенки.', en: 'Sorts and ships substances; helps make materials for the cell wall.' } },
  { id: 'ribosomes', color: '#292640',
    name: { kz: 'Рибосомалар', ru: 'Рибосомы', en: 'Ribosomes' },
    info: { kz: 'Ақуыз түзетін ұсақ органоидтар.', ru: 'Мелкие органоиды, синтезирующие белок.', en: 'Tiny organelles that make proteins.' } },
];

export function buildPlantCell(): BuildResult {
  const root = new THREE.Group();
  const parts: Record<string, THREE.Mesh[]> = {};
  const W = 4.4, H = 2.8, D = 2.8;
  const wallGeo = new THREE.BoxGeometry(W, H, D, 6, 6, 6);
  // round the corners slightly
  const p = wallGeo.attributes.position as THREE.BufferAttribute; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize().multiply(new THREE.Vector3(W / 2, H / 2, D / 2));
    v.lerp(n, 0.18); p.setXYZ(i, v.x, v.y, v.z);
  }
  wallGeo.computeVertexNormals();
  root.add(tag(new THREE.Mesh(wallGeo, mat('#3DBB7A', { transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })), 'wall', parts));
  root.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, D)), new THREE.LineBasicMaterial({ color: '#2B8A57', transparent: true, opacity: 0.5 })));
  const memGeo = wallGeo.clone().scale(0.95, 0.93, 0.93);
  root.add(tag(new THREE.Mesh(memGeo, mat('#62B9F4', { transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })), 'membrane', parts));
  const vac = new THREE.Mesh(bumpy(new THREE.SphereGeometry(1, 48, 32), 0.03, 2.5, 4).scale(1.35, 0.95, 0.95), mat('#9FD8F5', { transparent: true, opacity: 0.55 }));
  vac.position.set(0.55, 0.1, -0.15);
  root.add(tag(vac, 'vacuole', parts));
  const r = rng(11);
  const chMat = mat('#2E9E4F');
  for (let i = 0; i < 14; i++) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14).scale(1.4, 0.55, 0.9), chMat);
    const a = (i / 14) * Math.PI * 2;
    c.position.set(Math.cos(a) * 1.85, Math.sin(a * 2) * 0.95, Math.sin(a) * 1.05);
    c.rotation.set(r() * 3, r() * 3, r() * 3);
    root.add(tag(c, 'chloroplasts', parts));
    const g = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12), mat('#1B6B33'));
    g.position.copy(c.position); g.rotation.copy(c.rotation); g.translateY(0.11);
    root.add(tag(g, 'chloroplasts', parts));
  }
  organelleSet(parts, root, true);
  return { root, parts };
}
