import * as THREE from 'three';
import { capsuleBetween, mat, rng, tag, tube, type BuildResult, type LabPart } from './engine';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ================================================================= HUMAN BODY SYSTEMS
export type BodySystem = 'digestive' | 'respiratory' | 'circulatory' | 'nervous';
export const bodySystems: { id: BodySystem; color: string; name: { kz: string; ru: string; en: string } }[] = [
  { id: 'digestive', color: '#FFB84D', name: { kz: 'Ас қорыту жүйесі', ru: 'Пищеварительная система', en: 'Digestive system' } },
  { id: 'respiratory', color: '#62B9F4', name: { kz: 'Тыныс алу жүйесі', ru: 'Дыхательная система', en: 'Respiratory system' } },
  { id: 'circulatory', color: '#FF4D5E', name: { kz: 'Қанайналым жүйесі', ru: 'Кровеносная система', en: 'Circulatory system' } },
  { id: 'nervous', color: '#7558DB', name: { kz: 'Жүйке жүйесі', ru: 'Нервная система', en: 'Nervous system' } },
];

export const bodyParts: (LabPart & { system: BodySystem })[] = [
  { id: 'esophagus', system: 'digestive', name: { kz: 'Өңеш', ru: 'Пищевод', en: 'Oesophagus' }, info: { kz: 'Жұтқыншақтан асқазанға тағамды жеткізетін бұлшықетті түтік.', ru: 'Мышечная трубка, по которой пища попадает из глотки в желудок.', en: 'A muscular tube that carries food from the throat to the stomach.' } },
  { id: 'stomach', system: 'digestive', name: { kz: 'Асқазан', ru: 'Желудок', en: 'Stomach' }, info: { kz: 'Тағамды сақтап, араластырады; асқазан сөлі ақуыздардың қорытылуын бастайды.', ru: 'Накапливает и перемешивает пищу; желудочный сок начинает переваривание белков.', en: 'Stores and churns food; gastric juice starts the digestion of proteins.' } },
  { id: 'liver', system: 'digestive', name: { kz: 'Бауыр', ru: 'Печень', en: 'Liver' }, info: { kz: 'Ең ірі без. Өт түзеді (майды қорытуға көмектеседі), зиянды заттарды залалсыздандырады, гликоген қорын сақтайды.', ru: 'Самая крупная железа. Вырабатывает желчь (помогает переваривать жиры), обезвреживает вредные вещества, запасает гликоген.', en: 'The largest gland. It makes bile (helps digest fats), removes harmful substances and stores glycogen.' } },
  { id: 'small', system: 'digestive', name: { kz: 'Аш ішек', ru: 'Тонкий кишечник', en: 'Small intestine' }, info: { kz: 'Қорытудың негізгі бөлігі осында аяқталады; бүрлер арқылы қоректік заттар қанға сіңеді.', ru: 'Здесь завершается переваривание; через ворсинки питательные вещества всасываются в кровь.', en: 'Digestion is completed here and nutrients are absorbed into the blood through the villi.' } },
  { id: 'large', system: 'digestive', name: { kz: 'Тоқ ішек', ru: 'Толстый кишечник', en: 'Large intestine' }, info: { kz: 'Суды сіңіреді, қорытылмаған қалдықтарды шығаруға дайындайды; пайдалы бактериялар мекендейді.', ru: 'Всасывает воду и формирует непереваренные остатки; здесь живут полезные бактерии.', en: 'Absorbs water and forms waste from undigested food; useful bacteria live here.' } },
  { id: 'trachea', system: 'respiratory', name: { kz: 'Кеңірдек', ru: 'Трахея', en: 'Trachea' }, info: { kz: 'Шеміршек сақиналары бар түтік; ауаны көмейден бронхтарға өткізеді.', ru: 'Трубка с хрящевыми полукольцами; проводит воздух от гортани к бронхам.', en: 'A tube strengthened by rings of cartilage that carries air to the bronchi.' } },
  { id: 'lungs', system: 'respiratory', name: { kz: 'Өкпе', ru: 'Лёгкие', en: 'Lungs' }, info: { kz: 'Альвеолаларда газ алмасу жүреді: қанға оттек өтеді, қаннан көмірқышқыл газы шығады.', ru: 'В альвеолах идёт газообмен: кислород поступает в кровь, углекислый газ выходит из неё.', en: 'Gas exchange happens in the alveoli: oxygen enters the blood and carbon dioxide leaves it.' } },
  { id: 'heart', system: 'circulatory', name: { kz: 'Жүрек', ru: 'Сердце', en: 'Heart' }, info: { kz: 'Төрт камералы бұлшықетті мүше; қанды тамырлар арқылы айдайды.', ru: 'Четырёхкамерный мышечный орган; перекачивает кровь по сосудам.', en: 'A four-chambered muscular organ that pumps blood through the vessels.' } },
  { id: 'arteries', system: 'circulatory', name: { kz: 'Артериялар', ru: 'Артерии', en: 'Arteries' }, info: { kz: 'Қанды жүректен мүшелерге апаратын қалың қабырғалы тамырлар.', ru: 'Толстостенные сосуды, несущие кровь от сердца к органам.', en: 'Thick-walled vessels that carry blood away from the heart.' } },
  { id: 'veins', system: 'circulatory', name: { kz: 'Веналар', ru: 'Вены', en: 'Veins' }, info: { kz: 'Қанды мүшелерден жүрекке қайтаратын тамырлар; көбінде қақпақшалары бар.', ru: 'Сосуды, возвращающие кровь от органов к сердцу; многие имеют клапаны.', en: 'Vessels that return blood to the heart; many have valves.' } },
  { id: 'brain', system: 'nervous', name: { kz: 'Ми', ru: 'Головной мозг', en: 'Brain' }, info: { kz: 'Орталық жүйке жүйесінің басты мүшесі: сезімді қабылдайды, ойлайды, бүкіл ағзаны басқарады.', ru: 'Главный орган центральной нервной системы: воспринимает ощущения, мыслит, управляет организмом.', en: 'The main organ of the central nervous system: it senses, thinks and controls the body.' } },
  { id: 'spinal', system: 'nervous', name: { kz: 'Жұлын', ru: 'Спинной мозг', en: 'Spinal cord' }, info: { kz: 'Омыртқа өзегінде орналасқан; ми мен дене арасында сигналдар өткізеді, рефлекстерді басқарады.', ru: 'Лежит в позвоночном канале; проводит сигналы между мозгом и телом и управляет рефлексами.', en: 'Runs inside the spine; carries signals between the brain and the body and controls reflexes.' } },
  { id: 'nerves', system: 'nervous', name: { kz: 'Жүйкелер', ru: 'Нервы', en: 'Nerves' }, info: { kz: 'Перифериялық жүйке жүйесі: сезім мүшелерінен және бұлшықеттерге сигнал тасиды.', ru: 'Периферическая нервная система: передают сигналы от органов чувств и к мышцам.', en: 'The peripheral nervous system: they carry signals from the senses and to the muscles.' } },
];

export function buildBody(): BuildResult & { systems: Record<BodySystem, THREE.Group> } {
  const root = new THREE.Group();
  const parts: Record<string, THREE.Mesh[]> = {};
  const systems = Object.fromEntries(bodySystems.map((s) => [s.id, new THREE.Group()])) as Record<BodySystem, THREE.Group>;
  Object.values(systems).forEach((g) => root.add(g));
  // translucent body
  const skin = new THREE.MeshStandardMaterial({ color: '#C9BDF5', transparent: true, opacity: 0.16, depthWrite: false, roughness: 0.9 });
  const body = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24).scale(0.9, 1.05, 1), skin); head.position.y = 3.2; body.add(head);
  body.add(capsuleBetween(V(0, 2.8, 0), V(0, 2.55, 0), 0.16, skin));
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.4, 8, 24).scale(1, 1, 0.62), skin); torso.position.y = 1.6; body.add(torso);
  for (const s of [-1, 1]) {
    body.add(capsuleBetween(V(0.72 * s, 2.35, 0), V(0.95 * s, 0.7, 0), 0.14, skin));
    body.add(capsuleBetween(V(0.28 * s, 0.6, 0), V(0.3 * s, -1.9, 0), 0.2, skin));
  }
  body.traverse((o) => { o.raycast = () => undefined; });
  root.add(body);

  const sys = (id: string) => systems[bodyParts.find((p) => p.id === id)!.system];
  const put = (id: string, mesh: THREE.Mesh) => { sys(id).add(tag(mesh, id, parts)); return mesh; };
  const col = { dig: '#F5A04A', resp: '#7CC3F5', red: '#E8475A', blue: '#4A6FD8', nerve: '#8E6FF0' };

  // digestive
  put('esophagus', new THREE.Mesh(tube([[0, 2.75, -0.05], [0, 2.3, -0.12], [0.02, 1.85, -0.1], [0.15, 1.55, 0]], 0.05).geo, mat(col.dig)));
  const stomach = put('stomach', new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24).scale(1.25, 0.85, 0.75), mat('#F08A3C')));
  stomach.position.set(0.3, 1.38, 0.05); stomach.rotation.z = -0.4;
  const liver = put('liver', new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 24).scale(1.35, 0.6, 0.8), mat('#9B3B3B')));
  liver.position.set(-0.28, 1.55, 0.08); liver.rotation.z = 0.25;
  const coil: [number, number, number][] = [];
  for (let i = 0; i <= 120; i++) { const a = i * 0.42; const r = 0.12 + (i % 30) / 30 * 0.18; coil.push([Math.cos(a) * r, 0.95 - i * 0.0055, 0.12 + Math.sin(a) * r * 0.6]); }
  put('small', new THREE.Mesh(tube(coil, 0.045, 400).geo, mat('#F7B267')));
  put('large', new THREE.Mesh(tube([[-0.45, 0.25, 0.08], [-0.48, 0.85, 0.08], [-0.3, 1.08, 0.1], [0.3, 1.08, 0.1], [0.48, 0.85, 0.08], [0.45, 0.35, 0.08], [0.2, 0.15, 0.02], [0, 0.05, -0.05]], 0.08, 120).geo, mat('#D9894A')));
  // respiratory
  put('trachea', new THREE.Mesh(tube([[0, 2.85, 0.08], [0, 2.45, 0.08], [0, 2.2, 0.06]], 0.055).geo, mat(col.resp)));
  for (const s of [-1, 1]) {
    put('trachea', new THREE.Mesh(tube([[0, 2.2, 0.06], [0.15 * s, 2.05, 0.04], [0.28 * s, 1.95, 0.02]], 0.035).geo, mat(col.resp)));
    const lung = put('lungs', new THREE.Mesh(new THREE.SphereGeometry(0.33, 32, 24).scale(0.95, 1.55, 0.85), mat('#F29BAE', { transparent: true, opacity: 0.9 })));
    lung.position.set(0.38 * s, 2.0, 0);
  }
  // circulatory
  const heart = put('heart', new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18).scale(1, 1.2, 0.9), mat('#D63447')));
  heart.position.set(0.08, 1.95, 0.18); heart.rotation.z = 0.5;
  const art: [number, number, number][][] = [
    [[0.05, 2.1, 0.15], [0.0, 2.35, 0.05], [-0.1, 2.3, -0.1], [-0.05, 1.5, -0.15], [0, 0.6, -0.15], [0.25, 0.2, -0.05], [0.28, -1.8, 0.05]],
    [[0, 0.6, -0.15], [-0.25, 0.2, -0.05], [-0.28, -1.8, 0.05]],
    [[0.0, 2.35, 0.05], [0.08, 2.85, 0.1], [0.12, 3.15, 0.05]],
    [[-0.1, 2.32, -0.05], [-0.6, 2.4, 0], [-0.85, 1.4, 0.05], [-0.92, 0.75, 0.05]],
    [[0.02, 2.35, 0.0], [0.6, 2.4, 0], [0.85, 1.4, 0.05], [0.92, 0.75, 0.05]],
  ];
  art.forEach((p) => put('arteries', new THREE.Mesh(tube(p, 0.035).geo, mat(col.red))));
  art.forEach((p) => put('veins', new THREE.Mesh(tube(p.map(([x, y, z]) => [x * 1.12 + 0.04, y, z + 0.08]), 0.03).geo, mat(col.blue))));
  // nervous
  const brain = put('brain', new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24).scale(0.95, 0.8, 1.1), mat('#E9A6C8')));
  brain.position.set(0, 3.3, -0.02);
  put('spinal', new THREE.Mesh(tube([[0, 3.05, -0.1], [0, 2.4, -0.25], [0, 1.5, -0.3], [0, 0.75, -0.25]], 0.035).geo, mat(col.nerve)));
  const r = rng(5);
  for (let i = 0; i < 9; i++) {
    const y = 2.5 - i * 0.2;
    for (const s of [-1, 1]) {
      const end = i < 3 ? [0.9 * s, 0.7 + r() * 0.3, 0] : i > 6 ? [0.3 * s, -1.6 - r() * 0.2, 0.05] : [0.55 * s, y - 0.25, 0.1];
      put('nerves', new THREE.Mesh(tube([[0, y, -0.25], [0.25 * s, y - 0.05, -0.1], end as [number, number, number]], 0.012).geo, mat(col.nerve)));
    }
  }
  root.position.y = -0.7;
  return { root, parts, systems, update: (t) => { heart.scale.setScalar(1 + Math.max(0, Math.sin(t * 7.5)) * 0.06); } };
}

// ================================================================= PLANT
export const plantParts: LabPart[] = [
  { id: 'root', name: { kz: 'Тамыр', ru: 'Корень', en: 'Root' }, info: { kz: 'Өсімдікті топыраққа бекітеді; тамыр түктері арқылы су мен минералды тұздарды сіңіреді. Кейбір өсімдіктерде қор жинайды.', ru: 'Закрепляет растение в почве; корневыми волосками всасывает воду и минеральные соли. У некоторых растений запасает вещества.', en: 'Anchors the plant and absorbs water and mineral salts through root hairs. In some plants it stores food.' } },
  { id: 'stem', name: { kz: 'Сабақ', ru: 'Стебель', en: 'Stem' }, info: { kz: 'Жапырақ пен гүлді ұстайды. Ксилема арқылы су жоғары, флоэма арқылы органикалық заттар төмен және жоғары тасымалданады.', ru: 'Держит листья и цветки. По ксилеме вода идёт вверх, по флоэме органические вещества — к разным органам.', en: 'Holds up leaves and flowers. Xylem carries water up; phloem carries sugars to other parts.' } },
  { id: 'leaf', name: { kz: 'Жапырақ', ru: 'Лист', en: 'Leaf' }, info: { kz: 'Фотосинтездің негізгі мүшесі. Лептесіктер арқылы газ алмасады және су буландырады (транспирация).', ru: 'Главный орган фотосинтеза. Через устьица идёт газообмен и испарение воды (транспирация).', en: 'The main organ of photosynthesis. Gases are exchanged and water evaporates through stomata (transpiration).' } },
  { id: 'flower', name: { kz: 'Гүл', ru: 'Цветок', en: 'Flower' }, info: { kz: 'Тұқыммен көбею мүшесі: аталық (тозаңқап) және аналық (жатын) бөліктері бар; күлтелері жәндіктерді тартады.', ru: 'Орган семенного размножения: есть тычинки и пестик; лепестки привлекают насекомых-опылителей.', en: 'The organ of seed reproduction with stamens and a pistil; petals attract pollinating insects.' } },
  { id: 'fruit', name: { kz: 'Жеміс', ru: 'Плод', en: 'Fruit' }, info: { kz: 'Ұрықтанудан кейін гүлдің жатынынан дамиды; ішіндегі тұқымдарды қорғайды және таратады.', ru: 'Развивается из завязи после оплодотворения; защищает и распространяет семена.', en: 'Develops from the ovary after fertilisation; protects and spreads the seeds.' } },
  { id: 'bud', name: { kz: 'Бүршік', ru: 'Почка', en: 'Bud' }, info: { kz: 'Жаңа өркеннің немесе гүлдің бастамасы; сабақтың ұшында және жапырақ қолтығында болады.', ru: 'Зачаток нового побега или цветка; находится на верхушке стебля и в пазухах листьев.', en: 'The beginning of a new shoot or flower, at the tip of the stem and where leaves join it.' } },
];

export function buildPlant(): BuildResult {
  const root = new THREE.Group();
  const parts: Record<string, THREE.Mesh[]> = {};
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.6, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#8B5E3C', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  soil.position.y = -0.8; soil.raycast = () => undefined; root.add(soil);
  const top = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), new THREE.MeshStandardMaterial({ color: '#7A5233', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
  top.rotation.x = -Math.PI / 2; top.raycast = () => undefined; root.add(top);
  const r = rng(9);
  const rootMat = mat('#D8B98A');
  const grow = (from: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
    const pts: [number, number, number][] = [];
    const p = from.clone(); const d = dir.clone();
    for (let i = 0; i <= 6; i++) { pts.push([p.x, p.y, p.z]); d.add(V((r() - 0.5) * 0.4, -0.1, (r() - 0.5) * 0.4)).normalize(); p.addScaledVector(d, len / 6); }
    root.add(tag(new THREE.Mesh(tube(pts, rad, 24).geo, rootMat), 'root', parts));
    if (depth > 0) for (let k = 0; k < 3; k++) {
      const i = 2 + Math.floor(r() * 4);
      grow(V(...pts[i]), V(r() - 0.5, -0.6, r() - 0.5).normalize(), len * 0.55, rad * 0.6, depth - 1);
    }
  };
  grow(V(0, 0, 0), V(0, -1, 0), 1.4, 0.05, 2);
  const stemMat = mat('#4C9A3F');
  const stemPts: [number, number, number][] = [[0, 0, 0], [0.05, 0.8, 0], [-0.05, 1.6, 0.03], [0, 2.4, 0]];
  root.add(tag(new THREE.Mesh(tube(stemPts, 0.06).geo, stemMat), 'stem', parts));
  // leaves: a flat leaf shape
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.35, 0.25, 0, 0.9); leafShape.quadraticCurveTo(-0.35, 0.25, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 16);
  const leafMat = mat('#3DBB7A', { side: THREE.DoubleSide });
  [[0.6, 0.9, 1], [1.1, -2.2, 0.85], [1.6, 2.0, 0.7], [1.9, -0.6, 0.6]].forEach(([y, rot, s]) => {
    const g = new THREE.Group(); g.position.set(0, y, 0); g.rotation.y = rot;
    const leaf = new THREE.Mesh(leafGeo, leafMat); leaf.scale.setScalar(s); leaf.rotation.set(-0.3, 0, -1.1); g.add(leaf);
    const vein = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.8 * s, 6), mat('#2B7A4B')); vein.rotation.set(-0.3, 0, -1.1); vein.position.set(0.34 * s, 0.13 * s, 0); g.add(vein);
    root.add(g); tag(leaf, 'leaf', parts); tag(vein, 'leaf', parts);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8).scale(1, 1.5, 1), mat('#8BCB5A')); bud.position.set(0.06, 0.08, 0); g.add(bud); tag(bud, 'bud', parts);
  });
  const tipBud = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8).scale(1, 1.6, 1), mat('#8BCB5A'));
  tipBud.position.set(0.35, 2.05, 0.1); root.add(tag(tipBud, 'bud', parts));
  root.add(tag(new THREE.Mesh(tube([[0, 1.9, 0], [0.2, 2.0, 0.05], [0.35, 2.0, 0.1]], 0.025).geo, stemMat), 'stem', parts));
  // flower
  const flower = new THREE.Group(); flower.position.set(0, 2.45, 0);
  const petalMat = mat('#FF8295', { side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10).scale(1, 0.25, 0.55), petalMat);
    const a = (i / 6) * Math.PI * 2; p.position.set(Math.cos(a) * 0.22, 0.05, Math.sin(a) * 0.22); p.rotation.y = -a; p.rotation.z = 0.35;
    flower.add(p); tag(p, 'flower', parts);
  }
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), mat('#FFB84D')); center.position.y = 0.08; flower.add(center); tag(center, 'flower', parts);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 5), mat('#F3E2B3')); st.position.set(Math.cos(a) * 0.07, 0.2, Math.sin(a) * 0.07); flower.add(st); tag(st, 'flower', parts);
  }
  root.add(flower);
  const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), mat('#E8475A'));
  fruit.position.set(-0.45, 1.35, 0.1); root.add(tag(fruit, 'fruit', parts));
  root.add(tag(new THREE.Mesh(tube([[-0.02, 1.5, 0], [-0.25, 1.55, 0.05], [-0.42, 1.48, 0.1]], 0.02).geo, stemMat), 'stem', parts));
  root.position.y = -0.4;
  return { root, parts, update: (t) => { flower.rotation.y = t * 0.15; } };
}

// ================================================================= ECOSYSTEM (steppe)
export interface EcoOrganism extends LabPart { role: 'producer' | 'consumer1' | 'consumer2' | 'consumer3' | 'decomposer' }
export const ecoOrganisms: EcoOrganism[] = [
  { id: 'grass', role: 'producer', name: { kz: 'Шөптер', ru: 'Травы', en: 'Grasses' }, info: { kz: 'Продуцент: фотосинтез арқылы күн энергиясын органикалық затқа айналдырады. Қоректік тізбек осыдан басталады.', ru: 'Продуцент: с помощью фотосинтеза превращает энергию Солнца в органическое вещество. С него начинается пищевая цепь.', en: 'Producer: turns sunlight into food by photosynthesis. Food chains start here.' } },
  { id: 'shrub', role: 'producer', name: { kz: 'Бұта', ru: 'Кустарник', en: 'Shrub' }, info: { kz: 'Продуцент. Жануарларға қорек әрі баспана береді.', ru: 'Продуцент. Даёт животным пищу и укрытие.', en: 'Producer. Gives animals food and shelter.' } },
  { id: 'grasshopper', role: 'consumer1', name: { kz: 'Шегіртке', ru: 'Кузнечик', en: 'Grasshopper' }, info: { kz: 'Бірінші реттік консумент (өсімдік қоректі).', ru: 'Консумент первого порядка (растительноядный).', en: 'Primary consumer (herbivore).' } },
  { id: 'hare', role: 'consumer1', name: { kz: 'Қоян', ru: 'Заяц', en: 'Hare' }, info: { kz: 'Бірінші реттік консумент: шөп пен бұталардың өркендерімен қоректенеді.', ru: 'Консумент первого порядка: питается травой и побегами кустарников.', en: 'Primary consumer: eats grass and young shoots.' } },
  { id: 'mouse', role: 'consumer1', name: { kz: 'Тышқан', ru: 'Полевая мышь', en: 'Field mouse' }, info: { kz: 'Бірінші реттік консумент: тұқымдар мен шөппен қоректенеді.', ru: 'Консумент первого порядка: ест семена и траву.', en: 'Primary consumer: eats seeds and grass.' } },
  { id: 'frog', role: 'consumer2', name: { kz: 'Бақа', ru: 'Лягушка', en: 'Frog' }, info: { kz: 'Екінші реттік консумент: жәндіктерді аулайды.', ru: 'Консумент второго порядка: ловит насекомых.', en: 'Secondary consumer: catches insects.' } },
  { id: 'fox', role: 'consumer2', name: { kz: 'Түлкі', ru: 'Лиса', en: 'Fox' }, info: { kz: 'Екінші реттік консумент (жыртқыш): кеміргіштер мен қояндарды аулайды.', ru: 'Консумент второго порядка (хищник): охотится на грызунов и зайцев.', en: 'Secondary consumer (predator): hunts rodents and hares.' } },
  { id: 'eagle', role: 'consumer3', name: { kz: 'Бүркіт', ru: 'Беркут', en: 'Golden eagle' }, info: { kz: 'Жоғары реттік консумент: тышқан, қоян сияқты жануарларды аулайды; табиғатта жауы аз.', ru: 'Консумент высшего порядка: охотится на зайцев, грызунов и других животных; естественных врагов почти нет.', en: 'Top consumer: hunts hares, rodents and other animals; it has few natural enemies.' } },
  { id: 'fungi', role: 'decomposer', name: { kz: 'Саңырауқұлақтар мен бактериялар', ru: 'Грибы и бактерии', en: 'Fungi and bacteria' }, info: { kz: 'Редуценттер: өлі қалдықтарды ыдыратып, минералды заттарды топыраққа қайтарады — оларды қайтадан өсімдіктер пайдаланады.', ru: 'Редуценты: разлагают мёртвые остатки и возвращают минеральные вещества в почву, где их снова используют растения.', en: 'Decomposers: break down dead remains and return minerals to the soil for plants to reuse.' } },
];
/** [food, eater] */
export const ecoLinks: [string, string][] = [
  ['grass', 'grasshopper'], ['grass', 'hare'], ['grass', 'mouse'], ['shrub', 'hare'],
  ['grasshopper', 'frog'], ['mouse', 'fox'], ['hare', 'fox'], ['mouse', 'eagle'], ['hare', 'eagle'], ['frog', 'eagle'],
];

export function buildEcosystem(): BuildResult & { anchor: Record<string, THREE.Vector3>; arrows: THREE.Group } {
  const root = new THREE.Group();
  const parts: Record<string, THREE.Mesh[]> = {};
  const anchor: Record<string, THREE.Vector3> = {};
  const ground = new THREE.Mesh(new THREE.CircleGeometry(5, 64), new THREE.MeshStandardMaterial({ color: '#CFE8A9' }));
  ground.rotation.x = -Math.PI / 2; ground.raycast = () => undefined; root.add(ground);
  const pond = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), new THREE.MeshStandardMaterial({ color: '#7CC3F5' }));
  pond.rotation.x = -Math.PI / 2; pond.position.set(2.2, 0.01, 1.5); pond.raycast = () => undefined; root.add(pond);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFD36E' }));
  sun.position.set(-3.5, 4, -3); sun.raycast = () => undefined; root.add(sun);
  const r = rng(21);
  const add = (id: string, mesh: THREE.Mesh, g: THREE.Object3D = root) => { g.add(tag(mesh, id, parts)); return mesh; };
  // grass tufts
  const gm = mat('#5DBB4E');
  for (let i = 0; i < 55; i++) {
    const a = r() * Math.PI * 2, d = 0.8 + r() * 3.8;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (Math.hypot(x - 2.2, z - 1.5) < 1.2) continue;
    const blade = add('grass', new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.35 + r() * 0.2, 4), gm));
    blade.position.set(x, 0.2, z); blade.rotation.z = (r() - 0.5) * 0.4;
  }
  anchor.grass = V(-1.2, 0.3, 1.8);
  // shrub
  for (const [x, y, z, s] of [[-2.6, 0.45, -0.6, 0.55], [-2.2, 0.35, -0.2, 0.4], [-2.9, 0.3, -0.1, 0.35]]) {
    const b = add('shrub', new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), mat('#3E8F45', { flatShading: true }))); b.position.set(x, y, z);
  }
  anchor.shrub = V(-2.6, 0.9, -0.5);
  const animal = (id: string, color: string, pos: [number, number, number], size: number, kind: 'hare' | 'mouse' | 'fox' | 'frog' | 'grasshopper') => {
    const g = new THREE.Group(); g.position.set(...pos); root.add(g);
    const m = mat(color);
    const body = add(id, new THREE.Mesh(new THREE.SphereGeometry(size, 20, 14).scale(1.4, 0.9, 0.9), m), g);
    body.position.y = size * 0.9;
    const head = add(id, new THREE.Mesh(new THREE.SphereGeometry(size * 0.6, 16, 12), m), g);
    head.position.set(size * 1.3, size * 1.4, 0);
    if (kind === 'hare' || kind === 'mouse' || kind === 'fox') {
      for (const s of [-1, 1]) {
        const ear = add(id, new THREE.Mesh(kind === 'hare' ? new THREE.CapsuleGeometry(size * 0.12, size * 0.8, 4, 8) : new THREE.ConeGeometry(size * 0.22, size * 0.45, 8), m), g);
        ear.position.set(size * 1.2, size * (kind === 'hare' ? 2.3 : 1.95), s * size * 0.25);
      }
    }
    if (kind === 'fox') { const tail = add(id, new THREE.Mesh(new THREE.ConeGeometry(size * 0.35, size * 1.4, 10), mat('#F7F3EE')), g); tail.position.set(-size * 1.6, size * 1.0, 0); tail.rotation.z = -Math.PI / 2.4; }
    if (kind === 'grasshopper') { for (const s of [-1, 1]) { const leg = add(id, new THREE.Mesh(new THREE.CylinderGeometry(size * 0.08, size * 0.08, size * 1.8, 5), m), g); leg.position.set(-size * 0.2, size * 1.1, s * size * 0.5); leg.rotation.z = 0.9; } }
    g.rotation.y = r() * Math.PI * 2;
    anchor[id] = V(pos[0], pos[1] + size * 2.6, pos[2]);
    return g;
  };
  animal('hare', '#B9A58C', [-0.8, 0, -1.2], 0.26, 'hare');
  animal('mouse', '#8C7B6B', [0.6, 0, 2.6], 0.12, 'mouse');
  animal('fox', '#E07B39', [1.4, 0, -1.6], 0.32, 'fox');
  animal('frog', '#4FA84A', [2.6, 0.02, 0.6], 0.15, 'frog');
  const hopper = animal('grasshopper', '#86B83C', [-0.6, 0.35, 2.4], 0.08, 'grasshopper');
  // eagle circling above
  const eagle = new THREE.Group(); root.add(eagle);
  const em = mat('#6B4A2F');
  const eb = add('eagle', new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12).scale(1.8, 0.8, 0.9), em), eagle);
  const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.lineTo(0.25, 0.9); wing.lineTo(-0.15, 0.85); wing.lineTo(-0.2, 0);
  for (const s of [-1, 1]) {
    const w = add('eagle', new THREE.Mesh(new THREE.ShapeGeometry(wing), mat('#5A3D26', { side: THREE.DoubleSide })), eagle);
    w.rotation.x = s * Math.PI / 2; w.position.z = s * 0.05;
  }
  const eh = add('eagle', new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), mat('#E8D9B5')), eagle); eh.position.x = 0.3;
  void eb;
  // decomposers: mushrooms by a fallen log
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.2, 14), mat('#7A5233')); log.rotation.z = Math.PI / 2; log.position.set(-1.8, 0.16, 2.6); log.raycast = () => undefined; root.add(log);
  for (const [x, z, s] of [[-2.1, 2.35, 1], [-1.6, 2.4, 0.8], [-1.3, 2.75, 0.7]]) {
    const st = add('fungi', new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.04 * s, 0.18 * s, 8), mat('#F3E8D2'))); st.position.set(x, 0.09 * s, z);
    const cap = add('fungi', new THREE.Mesh(new THREE.SphereGeometry(0.1 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#C9483B'))); cap.position.set(x, 0.17 * s, z);
  }
  anchor.fungi = V(-1.7, 0.5, 2.5);
  const arrows = new THREE.Group(); root.add(arrows);
  return {
    root, parts, anchor, arrows,
    update: (t) => {
      const a = t * 0.25; eagle.position.set(Math.cos(a) * 2.6, 3.0, Math.sin(a) * 2.6); eagle.rotation.y = -a - Math.PI / 2;
      anchor.eagle = eagle.position;
      hopper.position.y = 0.35 + Math.abs(Math.sin(t * 2)) * 0.15;
    },
  };
}
