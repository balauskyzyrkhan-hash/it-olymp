import * as THREE from 'three';
import { bumpy, capsuleBetween, mat, tag, tube, type BuildResult, type LabPart } from './engine';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ================================================================= HEART
export const heartParts: LabPart[] = [
  { id: 'ra', name: { kz: 'Оң жүрекше', ru: 'Правое предсердие', en: 'Right atrium' },
    info: { kz: 'Қуыс веналар арқылы денеден оттегі аз (веналық) қанды қабылдайды да, оң қарыншаға жібереді.', ru: 'Принимает из полых вен бедную кислородом (венозную) кровь от тела и передаёт её в правый желудочек.', en: 'Receives oxygen-poor blood from the body through the venae cavae and passes it to the right ventricle.' } },
  { id: 'rv', name: { kz: 'Оң қарынша', ru: 'Правый желудочек', en: 'Right ventricle' },
    info: { kz: 'Веналық қанды өкпе артериясы арқылы өкпеге айдайды — кіші қанайналым шеңбері осыдан басталады.', ru: 'Перекачивает венозную кровь по лёгочной артерии в лёгкие — отсюда начинается малый круг кровообращения.', en: 'Pumps oxygen-poor blood into the pulmonary artery towards the lungs — the start of the pulmonary circulation.' } },
  { id: 'la', name: { kz: 'Сол жүрекше', ru: 'Левое предсердие', en: 'Left atrium' },
    info: { kz: 'Өкпе веналары арқылы өкпеден оттегіге қаныққан (артериялық) қанды қабылдайды.', ru: 'Принимает насыщенную кислородом (артериальную) кровь из лёгких по лёгочным венам.', en: 'Receives oxygen-rich blood from the lungs through the pulmonary veins.' } },
  { id: 'lv', name: { kz: 'Сол қарынша', ru: 'Левый желудочек', en: 'Left ventricle' },
    info: { kz: 'Жүректің ең қалың қабырғалы бөлігі. Артериялық қанды қолқаға айдап, бүкіл денеге жібереді — үлкен қанайналым шеңбері.', ru: 'Самая толстостенная часть сердца. Выталкивает артериальную кровь в аорту, ко всему телу — большой круг кровообращения.', en: 'The thickest-walled chamber. It pumps oxygen-rich blood into the aorta and to the whole body — the systemic circulation.' } },
  { id: 'aorta', name: { kz: 'Қолқа', ru: 'Аорта', en: 'Aorta' },
    info: { kz: 'Ағзадағы ең үлкен артерия. Сол қарыншадан шығып, оттегіге бай қанды денеге таратады.', ru: 'Самая крупная артерия. Выходит из левого желудочка и разносит богатую кислородом кровь по телу.', en: 'The largest artery. It leaves the left ventricle and carries oxygen-rich blood to the body.' } },
  { id: 'pa', name: { kz: 'Өкпе артериясы', ru: 'Лёгочная артерия', en: 'Pulmonary artery' },
    info: { kz: 'Оң қарыншадан өкпеге веналық қан апарады. Бұл — веналық қан ағатын жалғыз артерия.', ru: 'Несёт венозную кровь из правого желудочка в лёгкие. Это артерия, по которой течёт венозная кровь.', en: 'Carries oxygen-poor blood from the right ventricle to the lungs — an artery that carries deoxygenated blood.' } },
  { id: 'vc', name: { kz: 'Қуыс веналар', ru: 'Полые вены', en: 'Venae cavae' },
    info: { kz: 'Жоғарғы және төменгі қуыс веналар денедегі веналық қанды оң жүрекшеге әкеледі.', ru: 'Верхняя и нижняя полые вены приносят венозную кровь от тела в правое предсердие.', en: 'The superior and inferior venae cavae bring oxygen-poor blood from the body into the right atrium.' } },
  { id: 'pv', name: { kz: 'Өкпе веналары', ru: 'Лёгочные вены', en: 'Pulmonary veins' },
    info: { kz: 'Өкпеден оттегіге қаныққан қанды сол жүрекшеге әкеледі.', ru: 'Приносят насыщенную кислородом кровь из лёгких в левое предсердие.', en: 'Bring oxygen-rich blood from the lungs into the left atrium.' } },
  { id: 'valves', name: { kz: 'Қақпақшалар', ru: 'Клапаны', en: 'Valves' },
    info: { kz: 'Жүрекшелер мен қарыншалар арасындағы және артериялар басындағы қақпақшалар қанның тек бір бағытта ағуын қамтамасыз етеді.', ru: 'Клапаны между предсердиями и желудочками и в начале артерий не дают крови течь обратно.', en: 'Valves between atria and ventricles and at the start of the arteries keep blood flowing one way.' } },
];

export function buildHeart(flow: boolean): BuildResult {
  const root = new THREE.Group();
  const parts: Record<string, THREE.Mesh[]> = {};
  const red = '#D94557', blue = '#4A6FD8';
  const chamber = (id: string, color: string, pos: THREE.Vector3, scale: [number, number, number], seed: number) => {
    const m = new THREE.Mesh(bumpy(new THREE.SphereGeometry(1, 48, 32), 0.02, 3, seed), mat(color, { roughness: 0.45 }));
    m.scale.set(...scale); m.position.copy(pos); root.add(tag(m, id, parts)); return m;
  };
  const lv = chamber('lv', '#C93C4E', V(0.38, -0.45, 0), [0.78, 1.05, 0.78], 1);
  lv.rotation.z = 0.35;
  const rv = chamber('rv', '#B85A75', V(-0.35, -0.3, 0.28), [0.72, 0.9, 0.62], 2);
  rv.rotation.z = -0.25;
  chamber('ra', '#8F6BB5', V(-0.78, 0.55, 0.05), [0.5, 0.5, 0.48], 3);
  chamber('la', '#E07A8A', V(0.62, 0.62, -0.35), [0.48, 0.42, 0.46], 4);

  const vessel = (id: string, color: string, pts: [number, number, number][], r: number) => {
    const t = tube(pts, r, 64); root.add(tag(new THREE.Mesh(t.geo, mat(color, { roughness: 0.4 })), id, parts)); return t.curve;
  };
  const aorta = vessel('aorta', red, [[0.15, 0.2, 0.05], [0.05, 0.95, 0.1], [0.0, 1.55, 0], [-0.45, 1.8, -0.25], [-0.75, 1.4, -0.6], [-0.7, 0.2, -0.75], [-0.65, -1.4, -0.7]], 0.2);
  vessel('aorta', red, [[0.0, 1.6, 0], [0.1, 2.25, 0.05]], 0.07);
  vessel('aorta', red, [[-0.3, 1.75, -0.15], [-0.32, 2.3, -0.15]], 0.07);
  const pa = vessel('pa', blue, [[-0.25, 0.25, 0.45], [-0.15, 0.95, 0.42], [0.2, 1.25, 0.15], [0.85, 1.25, -0.15], [1.35, 1.15, -0.3]], 0.17);
  vessel('pa', blue, [[0.2, 1.25, 0.15], [-0.6, 1.2, -0.1], [-1.25, 1.1, -0.25]], 0.13);
  const svc = vessel('vc', blue, [[-0.85, 2.1, 0.0], [-0.85, 1.3, 0.02], [-0.82, 0.75, 0.05]], 0.17);
  const ivc = vessel('vc', blue, [[-0.75, -1.5, -0.2], [-0.8, -0.6, -0.1], [-0.8, 0.3, 0.0]], 0.18);
  const pv = vessel('pv', red, [[1.6, 0.75, -0.55], [1.1, 0.7, -0.45], [0.7, 0.62, -0.38]], 0.09);
  vessel('pv', red, [[1.55, 0.35, -0.6], [1.05, 0.5, -0.5], [0.7, 0.58, -0.4]], 0.09);
  // valves: thin rings at the openings
  const vm = mat('#F3E2B3');
  for (const [p, rot] of [[V(-0.55, 0.15, 0.2), 0.6], [V(0.5, 0.15, -0.15), -0.4], [V(0.15, 0.25, 0.05), 0], [V(-0.25, 0.3, 0.45), 0.2]] as [THREE.Vector3, number][]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 10, 28), vm);
    ring.position.copy(p); ring.rotation.set(Math.PI / 2, 0, rot); root.add(tag(ring, 'valves', parts));
  }
  // coronary-like surface lines (decoration)
  const cor = tube([[0.1, 0.35, 0.65], [0.05, -0.2, 0.75], [0.25, -0.9, 0.6], [0.45, -1.35, 0.3]], 0.025);
  root.add(new THREE.Mesh(cor.geo, mat('#F2B13C')));

  // blood-flow particles: blue body → RA → RV → lungs; red lungs → LA → LV → body
  const flows: { curve: THREE.CatmullRomCurve3; color: string }[] = [
    { curve: new THREE.CatmullRomCurve3([...svc.getPoints(6), V(-0.75, 0.45, 0.1), V(-0.45, -0.25, 0.35), V(-0.25, 0.3, 0.45), ...pa.getPoints(10)]), color: '#6E8DFF' },
    { curve: new THREE.CatmullRomCurve3([...ivc.getPoints(6), V(-0.7, 0.45, 0.1), V(-0.45, -0.4, 0.35), V(-0.25, 0.3, 0.45), ...pa.getPoints(10).slice(2)]), color: '#6E8DFF' },
    { curve: new THREE.CatmullRomCurve3([...pv.getPoints(6), V(0.6, 0.55, -0.3), V(0.45, -0.6, 0.05), V(0.15, 0.25, 0.05), ...aorta.getPoints(14)]), color: '#FF4D5E' },
  ];
  const dots: { m: THREE.Mesh; c: THREE.CatmullRomCurve3; off: number }[] = [];
  if (flow) {
    flows.forEach((f, i) => {
      const dm = new THREE.MeshBasicMaterial({ color: f.color });
      for (let k = 0; k < 14; k++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), dm);
        root.add(m); dots.push({ m, c: f.curve, off: k / 14 + i * 0.03 });
      }
    });
  }
  return {
    root, parts,
    update: (t) => {
      const beat = 1 + Math.max(0, Math.sin(t * 7.5)) * 0.03; // ~72 beats per minute
      lv.scale.set(0.78 * beat, 1.05 * beat, 0.78 * beat); rv.scale.set(0.72 * beat, 0.9 * beat, 0.62 * beat);
      for (const d of dots) d.c.getPointAt((t * 0.12 + d.off) % 1, d.m.position);
    },
  };
}

// ================================================================= SKELETON
export const skeletonParts: LabPart[] = [
  { id: 'skull', name: { kz: 'Бассүйек', ru: 'Череп', en: 'Skull' }, info: { kz: 'Миды қорғайды. Ми сауыты мен бет сүйектерінен тұрады; олардың көбі жіксыз (қозғалмай) байланысқан.', ru: 'Защищает головной мозг. Состоит из мозгового и лицевого отделов; большинство костей соединены неподвижно (швами).', en: 'Protects the brain. Made of the cranium and facial bones; most are joined by fixed joints (sutures).' } },
  { id: 'mandible', name: { kz: 'Төменгі жақ сүйегі', ru: 'Нижняя челюсть', en: 'Mandible (lower jaw)' }, info: { kz: 'Бассүйектің жалғыз қозғалмалы сүйегі. Шайнауға және сөйлеуге қатысады.', ru: 'Единственная подвижная кость черепа. Участвует в жевании и речи.', en: 'The only movable bone of the skull; used for chewing and speaking.' } },
  { id: 'spine', name: { kz: 'Омыртқа жотасы', ru: 'Позвоночник', en: 'Spine (vertebral column)' }, info: { kz: '33–34 омыртқадан тұрады: мойын (7), кеуде (12), бел (5), сегізкөз және құйымшақ бөлімдері. Жұлынды қорғайды, денені тік ұстайды.', ru: 'Состоит из 33–34 позвонков: шейный (7), грудной (12), поясничный (5), крестцовый и копчиковый отделы. Защищает спинной мозг и держит тело.', en: 'Made of 33–34 vertebrae: cervical (7), thoracic (12), lumbar (5), sacral and coccygeal regions. It protects the spinal cord and supports the body.' } },
  { id: 'ribs', name: { kz: 'Қабырғалар', ru: 'Рёбра', en: 'Ribs' }, info: { kz: '12 жұп қабырға кеуде омыртқаларымен байланысып, кеуде қуысын құрайды; жүрек пен өкпені қорғайды.', ru: '12 пар рёбер соединены с грудными позвонками и образуют грудную клетку, защищающую сердце и лёгкие.', en: '12 pairs of ribs attach to the thoracic vertebrae and form the rib cage, which protects the heart and lungs.' } },
  { id: 'sternum', name: { kz: 'Төс сүйек', ru: 'Грудина', en: 'Sternum (breastbone)' }, info: { kz: 'Кеуденің алдыңғы жағындағы жалпақ сүйек; жоғарғы қабырғалар оған шеміршек арқылы бекиді.', ru: 'Плоская кость спереди грудной клетки; к ней хрящами прикрепляются верхние рёбра.', en: 'A flat bone at the front of the chest; the upper ribs join it by cartilage.' } },
  { id: 'shoulder', name: { kz: 'Бұғана мен жауырын', ru: 'Ключица и лопатка', en: 'Clavicle and scapula' }, info: { kz: 'Иық белдеуін құрайды: қолды денеге байланыстырады.', ru: 'Образуют пояс верхних конечностей и соединяют руку с туловищем.', en: 'They form the shoulder girdle that connects the arm to the trunk.' } },
  { id: 'humerus', name: { kz: 'Тоқпан жілік', ru: 'Плечевая кость', en: 'Humerus' }, info: { kz: 'Иықтағы ұзын түтікті сүйек. Иық және шынтақ буындарын құрауға қатысады.', ru: 'Длинная трубчатая кость плеча; участвует в плечевом и локтевом суставах.', en: 'The long bone of the upper arm; part of the shoulder and elbow joints.' } },
  { id: 'forearm', name: { kz: 'Кәрі жілік пен шынтақ жілік', ru: 'Лучевая и локтевая кости', en: 'Radius and ulna' }, info: { kz: 'Білектің екі сүйегі. Олардың арқасында алақанды жоғары-төмен бұра аламыз.', ru: 'Две кости предплечья; благодаря им мы можем поворачивать ладонь.', en: 'The two forearm bones; they let us turn the palm up and down.' } },
  { id: 'hand', name: { kz: 'Қол басы сүйектері', ru: 'Кости кисти', en: 'Hand bones' }, info: { kz: 'Білезік, алақан және саусақ сүйектері; ұсақ дәл қимылдарды қамтамасыз етеді.', ru: 'Кости запястья, пясти и фаланги пальцев обеспечивают точные движения.', en: 'Wrist (carpal), palm (metacarpal) and finger bones (phalanges) allow precise movements.' } },
  { id: 'pelvis', name: { kz: 'Жамбас сүйектері', ru: 'Тазовые кости', en: 'Pelvis' }, info: { kz: 'Аяқты денеге байланыстырады, ішкі мүшелерге тірек болады.', ru: 'Соединяют ноги с туловищем и служат опорой внутренним органам.', en: 'Connects the legs to the trunk and supports the abdominal organs.' } },
  { id: 'femur', name: { kz: 'Ортан жілік', ru: 'Бедренная кость', en: 'Femur' }, info: { kz: 'Адам денесіндегі ең ұзын әрі ең берік сүйек.', ru: 'Самая длинная и прочная кость тела человека.', en: 'The longest and strongest bone in the human body.' } },
  { id: 'patella', name: { kz: 'Тізе тостағаны', ru: 'Надколенник', en: 'Patella (kneecap)' }, info: { kz: 'Тізе буынын алдыңғы жағынан қорғайтын шағын сүйек.', ru: 'Небольшая кость, защищающая коленный сустав спереди.', en: 'A small bone that protects the front of the knee joint.' } },
  { id: 'leg', name: { kz: 'Үлкен және кіші жіліншік', ru: 'Большая и малая берцовые кости', en: 'Tibia and fibula' }, info: { kz: 'Сирақтың екі сүйегі; үлкен жіліншік дене салмағының негізгі бөлігін көтереді.', ru: 'Две кости голени; большеберцовая несёт основную массу тела.', en: 'The two lower-leg bones; the tibia carries most of the body weight.' } },
  { id: 'foot', name: { kz: 'Аяқ басы сүйектері', ru: 'Кости стопы', en: 'Foot bones' }, info: { kz: 'Тілерсек, табан және саусақ сүйектері күмбез түзеді — ол жүргенде соққыны жұмсартады.', ru: 'Кости предплюсны, плюсны и пальцев образуют свод, смягчающий толчки при ходьбе.', en: 'Tarsal, metatarsal and toe bones form an arch that cushions each step.' } },
];

export function buildSkeleton(): BuildResult {
  const root = new THREE.Group();
  const parts: Record<string, THREE.Mesh[]> = {};
  const bone = mat('#F2EBDD', { roughness: 0.7 });
  const B = (_id: string) => bone.clone();
  const mats: Record<string, THREE.Material> = {};
  const m = (id: string) => (mats[id] ??= B(id));
  const add = (id: string, mesh: THREE.Mesh) => { mesh.material = m(id); root.add(tag(mesh, id, parts)); return mesh; };
  const cap = (id: string, a: THREE.Vector3, b: THREE.Vector3, r: number) => add(id, capsuleBetween(a, b, r, m(id)));

  const skull = add('skull', new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 28).scale(0.9, 1, 1.05), m('skull')));
  skull.position.set(0, 3.25, 0);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshStandardMaterial({ color: '#3B3346' }));
    eye.position.set(0.15 * s, 3.25, 0.37); root.add(eye);
  }
  add('mandible', new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 10, 24, Math.PI), m('mandible'))).position.set(0, 2.95, 0.12);
  parts.mandible[0].rotation.set(Math.PI / 2 + 0.5, 0, Math.PI);
  // spine
  for (let i = 0; i < 24; i++) {
    const y = 2.75 - i * 0.075 * (i < 7 ? 1 : 1.18);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.055 + i * 0.002, 0.055 + i * 0.002, 0.06, 12), m('spine'));
    v.position.set(0, y, -0.12 + Math.sin(i / 23 * Math.PI * 2) * 0.05); add('spine', v);
  }
  // ribs
  for (let i = 0; i < 12; i++) {
    const r = 0.36 + Math.sin((i / 11) * Math.PI) * 0.12;
    for (const s of [-1, 1]) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 30, i < 10 ? Math.PI * 0.85 : Math.PI * 0.45), m('ribs'));
      rib.position.set(0, 2.42 - i * 0.085, -0.12);
      rib.rotation.set(Math.PI / 2 - 0.25, 0, s > 0 ? -0.15 : Math.PI + 0.15);
      rib.scale.set(1, 0.8, 1);
      add('ribs', rib);
    }
  }
  cap('sternum', V(0, 2.45, 0.24), V(0, 1.85, 0.26), 0.05);
  for (const s of [-1, 1]) {
    cap('shoulder', V(0.05 * s, 2.55, 0.12), V(0.55 * s, 2.6, -0.05), 0.035);
    add('shoulder', new THREE.Mesh(new THREE.CircleGeometry(0.22, 3), m('shoulder'))).position.set(0.42 * s, 2.35, -0.3);
    parts.shoulder[parts.shoulder.length - 1].rotation.set(0, Math.PI, Math.PI / 2);
    (parts.shoulder[parts.shoulder.length - 1].material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    cap('humerus', V(0.62 * s, 2.5, -0.05), V(0.72 * s, 1.55, -0.05), 0.06);
    cap('forearm', V(0.73 * s, 1.5, -0.03), V(0.82 * s, 0.7, 0.05), 0.04);
    cap('forearm', V(0.78 * s, 1.5, -0.08), V(0.9 * s, 0.72, -0.02), 0.035);
    add('hand', new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.05), m('hand'))).position.set(0.88 * s, 0.55, 0.02);
    for (let f = 0; f < 5; f++) cap('hand', V((0.82 + f * 0.03) * s, 0.46, 0.02), V((0.82 + f * 0.035) * s, f === 0 ? 0.36 : 0.26, 0.04), 0.014);
    cap('femur', V(0.22 * s, 0.85, 0), V(0.18 * s, -0.55, 0.02), 0.075);
    add('patella', new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10).scale(1, 1.2, 0.6), m('patella'))).position.set(0.18 * s, -0.6, 0.1);
    cap('leg', V(0.17 * s, -0.68, 0.02), V(0.16 * s, -1.95, 0), 0.055);
    cap('leg', V(0.27 * s, -0.7, -0.03), V(0.25 * s, -1.9, -0.03), 0.03);
    add('foot', new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.4), m('foot'))).position.set(0.18 * s, -2.06, 0.12);
  }
  const pelvis = add('pelvis', new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 12, 32), m('pelvis')));
  pelvis.position.set(0, 0.92, -0.05); pelvis.rotation.x = Math.PI / 2 - 0.35; pelvis.scale.set(1.15, 1, 0.7);
  root.position.y = -0.6;
  return { root, parts };
}

// ================================================================= BRAIN
export const brainParts: LabPart[] = [
  { id: 'frontal', color: '#7558DB', name: { kz: 'Маңдай бөлігі', ru: 'Лобная доля', en: 'Frontal lobe' },
    info: { kz: 'Ойлау, жоспарлау, шешім қабылдау және ерікті қимылдарды басқарады; сөйлеу орталығының бірі осында.', ru: 'Отвечает за мышление, планирование, принятие решений и произвольные движения; здесь находится один из центров речи.', en: 'Thinking, planning, decision-making and voluntary movement; it also contains a speech area.' } },
  { id: 'parietal', color: '#48C9B0', name: { kz: 'Төбе бөлігі', ru: 'Теменная доля', en: 'Parietal lobe' },
    info: { kz: 'Тері сезімталдығын (жанасу, ауырсыну, температура) қабылдайды, кеңістікте бағдарлауға көмектеседі.', ru: 'Воспринимает кожную чувствительность (прикосновение, боль, температуру), помогает ориентироваться в пространстве.', en: 'Processes touch, pain and temperature and helps us sense where things are in space.' } },
  { id: 'temporal', color: '#FFB84D', name: { kz: 'Самай бөлігі', ru: 'Височная доля', en: 'Temporal lobe' },
    info: { kz: 'Есту орталығы осында; сөзді түсінуге және есте сақтауға қатысады.', ru: 'Здесь центр слуха; участвует в понимании речи и памяти.', en: 'Contains the hearing centre; involved in understanding speech and in memory.' } },
  { id: 'occipital', color: '#FF8295', name: { kz: 'Желке бөлігі', ru: 'Затылочная доля', en: 'Occipital lobe' },
    info: { kz: 'Көру орталығы: көзден келген ақпаратты өңдейді.', ru: 'Зрительный центр: обрабатывает информацию от глаз.', en: 'The visual centre: it processes information from the eyes.' } },
  { id: 'cerebellum', color: '#62B9F4', name: { kz: 'Мишық', ru: 'Мозжечок', en: 'Cerebellum' },
    info: { kz: 'Қимылдарды үйлестіреді және дене тепе-теңдігін сақтайды.', ru: 'Координирует движения и поддерживает равновесие тела.', en: 'Coordinates movement and keeps the body balanced.' } },
  { id: 'stem', color: '#B57EDC', name: { kz: 'Ми бағаны', ru: 'Ствол мозга', en: 'Brainstem' },
    info: { kz: 'Миды жұлынмен байланыстырады; тыныс алу, жүрек соғуы, жұтыну сияқты өмірлік маңызды қызметтерді реттейді.', ru: 'Соединяет головной мозг со спинным; регулирует дыхание, сердцебиение, глотание и другие жизненно важные функции.', en: 'Connects the brain to the spinal cord and controls vital functions such as breathing, heartbeat and swallowing.' } },
];

export function buildBrain(): BuildResult {
  const root = new THREE.Group();
  const parts: Record<string, THREE.Mesh[]> = {};
  const col = (id: string) => brainParts.find((p) => p.id === id)!.color!;
  // each hemisphere is one wrinkled ellipsoid split into lobes by the position of every triangle
  const lobeOf = (_x: number, y: number, z: number): string => {
    if (z > 0.35 && y > -0.35) return 'frontal';
    if (z < -0.5) return 'occipital';
    if (y < -0.12 && z > -0.5) return 'temporal';
    return 'parietal';
  };
  for (const side of [-1, 1]) {
    const g = bumpy(new THREE.SphereGeometry(1, 96, 64), 0.05, 11, side + 3).toNonIndexed();
    g.scale(0.62, 0.78, 1.15);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const buckets: Record<string, number[]> = { frontal: [], parietal: [], temporal: [], occipital: [] };
    for (let i = 0; i < pos.count; i += 3) {
      let cx = 0, cy = 0, cz = 0;
      for (let k = 0; k < 3; k++) { cx += pos.getX(i + k); cy += pos.getY(i + k); cz += pos.getZ(i + k); }
      // flatten the inner (medial) side a little so the hemispheres sit close together
      const b = buckets[lobeOf(cx / 3 * side, cy / 3, cz / 3)];
      for (let k = 0; k < 3; k++) {
        let x = pos.getX(i + k);
        if (x * side < -0.45) x = -0.45 * side + (x + 0.45 * side) * 0.25;
        b.push(x, pos.getY(i + k), pos.getZ(i + k));
      }
    }
    for (const [id, arr] of Object.entries(buckets)) {
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      lg.computeVertexNormals();
      const mesh = new THREE.Mesh(lg, mat(col(id), { roughness: 0.7, side: THREE.DoubleSide }));
      mesh.position.x = side * 0.5;
      root.add(tag(mesh, id, parts));
    }
  }
  const cb = new THREE.Mesh(bumpy(new THREE.SphereGeometry(0.55, 48, 32), 0.06, 18, 5).scale(1.5, 0.7, 0.9), mat(col('cerebellum'), { roughness: 0.7 }));
  cb.position.set(0, -0.75, -0.75); root.add(tag(cb, 'cerebellum', parts));
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 1.2, 24), mat(col('stem')));
  stem.position.set(0, -1.05, -0.2); stem.rotation.x = 0.3; root.add(tag(stem, 'stem', parts));
  return { root, parts };
}
