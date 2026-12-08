import * as THREE from 'three';
import { mat, tag, type BuildResult, type Tri } from './engine';

export type ShapeId = 'cube' | 'cuboid' | 'sphere' | 'cylinder' | 'cone' | 'prism' | 'pyramid';
export interface ShapeDef {
  id: ShapeId;
  name: Tri;
  params: { id: 'a' | 'b' | 'c' | 'r' | 'h'; label: Tri; min: number; max: number; def: number }[];
  /** formulas as text and computed values */
  volume: (p: Record<string, number>) => number;
  area: (p: Record<string, number>) => number;
  vText: string; sText: string;
  facts: Tri;
}

const L = (kz: string, ru: string, en: string): Tri => ({ kz, ru, en });
const edge = L('қыр a', 'ребро a', 'edge a');
const rad = L('радиус r', 'радиус r', 'radius r');
const hei = L('биіктік h', 'высота h', 'height h');

export const shapes: ShapeDef[] = [
  { id: 'cube', name: L('Куб', 'Куб', 'Cube'), params: [{ id: 'a', label: edge, min: 1, max: 6, def: 3 }],
    volume: ({ a }) => a ** 3, area: ({ a }) => 6 * a * a, vText: 'V = a³', sText: 'S = 6a²',
    facts: L('6 бет (бәрі — шаршы), 12 қыр, 8 төбе.', '6 граней (все — квадраты), 12 рёбер, 8 вершин.', '6 faces (all squares), 12 edges, 8 vertices.') },
  { id: 'cuboid', name: L('Тікбұрышты параллелепипед', 'Прямоугольный параллелепипед', 'Cuboid'),
    params: [{ id: 'a', label: L('ұзындық a', 'длина a', 'length a'), min: 1, max: 6, def: 4 }, { id: 'b', label: L('ен b', 'ширина b', 'width b'), min: 1, max: 6, def: 2 }, { id: 'c', label: L('биіктік c', 'высота c', 'height c'), min: 1, max: 6, def: 3 }],
    volume: ({ a, b, c }) => a * b * c, area: ({ a, b, c }) => 2 * (a * b + b * c + a * c), vText: 'V = abc', sText: 'S = 2(ab + bc + ac)',
    facts: L('6 бет (тіктөртбұрыштар), 12 қыр, 8 төбе. Қарама-қарсы беттері тең.', '6 граней (прямоугольники), 12 рёбер, 8 вершин. Противоположные грани равны.', '6 rectangular faces, 12 edges, 8 vertices. Opposite faces are equal.') },
  { id: 'sphere', name: L('Шар', 'Шар', 'Sphere'), params: [{ id: 'r', label: rad, min: 1, max: 5, def: 2 }],
    volume: ({ r }) => (4 / 3) * Math.PI * r ** 3, area: ({ r }) => 4 * Math.PI * r * r, vText: 'V = 4/3 · πr³', sText: 'S = 4πr²',
    facts: L('Бетінің барлық нүктесі центрден бірдей r қашықтықта жатыр.', 'Все точки поверхности находятся на расстоянии r от центра.', 'Every point on the surface is the same distance r from the centre.') },
  { id: 'cylinder', name: L('Цилиндр', 'Цилиндр', 'Cylinder'), params: [{ id: 'r', label: rad, min: 0.5, max: 4, def: 1.5 }, { id: 'h', label: hei, min: 1, max: 6, def: 3 }],
    volume: ({ r, h }) => Math.PI * r * r * h, area: ({ r, h }) => 2 * Math.PI * r * (r + h), vText: 'V = πr²h', sText: 'S = 2πr(r + h)',
    facts: L('Екі тең дөңгелек табаны және бүйір беті бар; бүйір бетін жазсақ — тіктөртбұрыш.', 'Два равных круглых основания и боковая поверхность; её развёртка — прямоугольник.', 'Two equal circular bases; the curved surface unrolls into a rectangle.') },
  { id: 'cone', name: L('Конус', 'Конус', 'Cone'), params: [{ id: 'r', label: rad, min: 0.5, max: 4, def: 1.5 }, { id: 'h', label: hei, min: 1, max: 6, def: 3 }],
    volume: ({ r, h }) => (Math.PI * r * r * h) / 3, area: ({ r, h }) => Math.PI * r * (r + Math.hypot(r, h)), vText: 'V = 1/3 · πr²h', sText: 'S = πr(r + l), l = √(r² + h²)',
    facts: L('Көлемі табаны мен биіктігі бірдей цилиндрдің көлемінен 3 есе кіші.', 'Объём в 3 раза меньше объёма цилиндра с тем же основанием и высотой.', 'Its volume is one third of a cylinder with the same base and height.') },
  { id: 'prism', name: L('Үшбұрышты призма', 'Треугольная призма', 'Triangular prism'), params: [{ id: 'a', label: L('табан қыры a', 'сторона основания a', 'base edge a'), min: 1, max: 5, def: 2.5 }, { id: 'h', label: hei, min: 1, max: 6, def: 3 }],
    volume: ({ a, h }) => (Math.sqrt(3) / 4) * a * a * h, area: ({ a, h }) => 2 * (Math.sqrt(3) / 4) * a * a + 3 * a * h, vText: 'V = S_таб · h = (√3/4)a² · h', sText: 'S = 2 · (√3/4)a² + 3ah',
    facts: L('Табандары — тең қабырғалы үшбұрыштар; 5 бет, 9 қыр, 6 төбе.', 'Основания — правильные треугольники; 5 граней, 9 рёбер, 6 вершин.', 'Bases are equilateral triangles; 5 faces, 9 edges, 6 vertices.') },
  { id: 'pyramid', name: L('Төртбұрышты пирамида', 'Четырёхугольная пирамида', 'Square pyramid'), params: [{ id: 'a', label: L('табан қыры a', 'сторона основания a', 'base edge a'), min: 1, max: 5, def: 3 }, { id: 'h', label: hei, min: 1, max: 6, def: 3 }],
    volume: ({ a, h }) => (a * a * h) / 3, area: ({ a, h }) => a * a + 2 * a * Math.hypot(a / 2, h), vText: 'V = 1/3 · a²h', sText: 'S = a² + 2a·√((a/2)² + h²)',
    facts: L('Табаны — шаршы, бүйір беттері — үшбұрыштар; 5 бет, 8 қыр, 5 төбе.', 'Основание — квадрат, боковые грани — треугольники; 5 граней, 8 рёбер, 5 вершин.', 'Square base, triangular sides; 5 faces, 8 edges, 5 vertices.') },
];

export function buildShape(id: ShapeId, p: Record<string, number>, wire: boolean): BuildResult {
  const root = new THREE.Group();
  const parts: Record<string, THREE.Mesh[]> = {};
  let geo: THREE.BufferGeometry;
  switch (id) {
    case 'cube': geo = new THREE.BoxGeometry(p.a, p.a, p.a); break;
    case 'cuboid': geo = new THREE.BoxGeometry(p.a, p.c, p.b); break;
    case 'sphere': geo = new THREE.SphereGeometry(p.r, 64, 48); break;
    case 'cylinder': geo = new THREE.CylinderGeometry(p.r, p.r, p.h, 64); break;
    case 'cone': geo = new THREE.ConeGeometry(p.r, p.h, 64); break;
    case 'prism': geo = new THREE.CylinderGeometry(p.a / Math.sqrt(3), p.a / Math.sqrt(3), p.h, 3); break;
    case 'pyramid': geo = new THREE.ConeGeometry(p.a / Math.SQRT2, p.h, 4); geo.rotateY(Math.PI / 4); break;
  }
  const solid = new THREE.Mesh(geo, mat('#7558DB', { transparent: true, opacity: wire ? 0.25 : 0.85, roughness: 0.35 }));
  root.add(tag(solid, 'solid', parts));
  const flat = !['sphere'].includes(id);
  if (flat) {
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), new THREE.LineBasicMaterial({ color: '#FFB84D' }));
    root.add(edges);
  }
  if (wire) root.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: '#292640', transparent: true, opacity: 0.25 })));
  // floor grid gives a sense of size (1 square = 1 unit)
  const grid = new THREE.GridHelper(12, 12, '#C9BDF5', '#E4DEFB');
  geo.computeBoundingBox();
  grid.position.y = geo.boundingBox!.min.y - 0.01;
  root.add(grid);
  return { root, parts };
}
