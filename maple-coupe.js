// Local dimensions are model pixels (22 px/m). Y is height above the carport.
function buildMapleCoupe(car, useWebGL) {
  const THREE = globalThis.HouseThree;
  const vertices3d = [];
  const colors = { day: [], night: [], blueprint: [] };
  const color3d = useWebGL ? new THREE.Color() : null;
  const blueprint = useWebGL ? new THREE.Color('#3984a0') : null;
  const wheelCenters = [-27.5, 29.5];
  const radius = 7;
  const paint = {
    hood: '#75878b', shoulder: '#566a70', flank: '#647a80',
    sill: '#405359', nose: '#52666c', roof: '#687c82', rear: '#495c62',
    glass: '#263b48', sideGlass: '#344d59', trim: '#35434a'
  };

  const fragment = document.createDocumentFragment();
  const subtract = (a, b) => a.map((value, axis) => value - b[axis]);
  const dot = (a, b) => a.reduce((sum, value, axis) => sum + value * b[axis], 0);
  const normalize = vector => {
    const length = Math.hypot(...vector);
    return vector.map(value => value / length);
  };

  // Project each planar outline for ear clipping, or build its CSS fallback.
  function surface(points, color, detail = '') {
    const vertices = points.map(([x, y, z]) => [x, -y, z]);
    const origin = vertices[0];
    const u = normalize(subtract(vertices[1], origin));
    const edge = subtract(vertices[2], origin);
    let v = normalize(edge.map((value, axis) => value - dot(edge, u) * u[axis]));
    let normal = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0]
    ];
    const midpoint = origin.map((_, axis) =>
      vertices.reduce((sum, vertex) => sum + vertex[axis], 0) / vertices.length);
    const nearestWheel = wheelCenters.reduce((a, b) =>
      Math.abs(a - midpoint[2]) < Math.abs(b - midpoint[2]) ? a : b);
    const interior = detail === 'coupe-tread' ? [midpoint[0], -radius, nearestWheel] : [0, -10.5, 8];
    if (dot(normal, subtract(midpoint, interior)) < 0) {
      v = v.map(value => -value);
      normal = normal.map(value => -value);
    }
    const flat = vertices.map(vertex => {
      const delta = subtract(vertex, origin);
      return [dot(delta, u), dot(delta, v)];
    });
    if (useWebGL) {
      const triangles = THREE.ShapeUtils.triangulateShape(flat.map(([x, y]) => new THREE.Vector2(x, y)), []);
      color3d.set(color);
      for (const triangle of triangles) {
        for (const i of triangle) {
          const [x, y, z] = points[i];
          vertices3d.push(125 + x, y - 103, z);
          const sheen = detail.includes('coupe-glass') ? 0.84 + 0.25 * (y - 17) / 12 : 1;
          colors.day.push(color3d.r * sheen, color3d.g * sheen, color3d.b * sheen);
          colors.night.push(color3d.r * 0.51, color3d.g * 0.56, color3d.b * 0.65);
          colors.blueprint.push(
            blueprint.r * 0.82 + color3d.r * 0.18,
            blueprint.g * 0.82 + color3d.g * 0.18,
            blueprint.b * 0.82 + color3d.b * 0.18
          );
        }
      }
      return;
    }

    const left = Math.min(...flat.map(([x]) => x));
    const top = Math.min(...flat.map(([, y]) => y));
    const width = Math.max(...flat.map(([x]) => x)) - left;
    const height = Math.max(...flat.map(([, y]) => y)) - top;
    const offset = origin.map((value, axis) => value + left * u[axis] + top * v[axis]);
    const face = document.createElement('div');
    face.className = `coupe-surface ${detail}`;
    face.style.width = `${width}px`;
    face.style.height = `${height}px`;
    face.style.setProperty('--coupe-color', color);
    face.style.clipPath = `polygon(${flat.map(([x, y]) =>
      `${(x - left) / width * 100}% ${(y - top) / height * 100}%`).join(', ')})`;
    face.style.transform = `matrix3d(${[...u, 0, ...v, 0, ...normal, 0, ...offset, 1].join(',')})`;
    fragment.append(face);
  }

  function quad(a, b, c, d, color, detail = '') {
    const ab = subtract(b, a);
    const ac = subtract(c, a);
    const normal = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    if (Math.abs(dot(subtract(d, a), normal)) < 0.001) {
      surface([a, b, c, d], color, detail);
    } else {
      surface([a, b, c], color, detail);
      surface([a, c, d], color, detail);
    }
  }

  // Section positions, half-widths and heights describe a complete body shell.
  const profile = [
    [-41, 17, 11.8], [-37, 20.5, 16], [-23, 21.4, 17.8],
    [16, 20.5, 17.1], [30, 21.4, 16.9], [47, 20.4, 15.6],
    [54, 18.8, 13.7], [58, 16.5, 10.7]
  ];
  const positions = new Set(profile.map(([z]) => z));
  for (const wheel of wheelCenters) {
    for (const offset of [-8.4, -7.2, -5.5, -3.2, 0, 3.2, 5.5, 7.2, 8.4]) {
      positions.add(wheel + offset);
    }
  }

  function section(z) {
    const index = profile.findIndex(([next]) => next >= z);
    const [start, width, height] = profile[Math.max(0, index - 1)];
    const [end, endWidth, endHeight] = profile[index];
    const t = start === end ? 0 : (z - start) / (end - start);
    const halfWidth = width + (endWidth - width) * t;
    const top = height + (endHeight - height) * t;
    const wheelDistance = Math.min(...wheelCenters.map(wheel => Math.abs(z - wheel)));
    const cut = wheelDistance < 8.4 ? 7 + Math.sqrt(8.4 ** 2 - wheelDistance ** 2) : 4;
    return { z, halfWidth, top, cut };
  }

  const sections = [...positions].sort((a, b) => a - b).map(section);
  function sidePoints({ z, halfWidth, top, cut }, side) {
    return [
      [side * (halfWidth - 3.2), top, z],
      [side * halfWidth, top - 1.1, z],
      [side * halfWidth, cut, z]
    ];
  }

  for (let i = 1; i < sections.length; i++) {
    const before = sections[i - 1];
    const after = sections[i];
    for (const side of [-1, 1]) {
      const a = sidePoints(before, side);
      const b = sidePoints(after, side);
      if (before.cut > 4 || after.cut > 4) {
        const inset = point => [point[0] - side * 2.4, point[1], point[2]];
        quad(a[2], inset(a[2]), inset(b[2]), b[2], paint.trim);
      }
    }
  }

  // The main body creases use only the broad profile stations. The extra
  // wheel-arch stations are needed on the lower side surfaces alone.
  for (let i = 1; i < profile.length; i++) {
    const before = section(profile[i - 1][0]);
    const after = section(profile[i][0]);
    for (const side of [-1, 1]) {
      const a = sidePoints(before, side);
      const b = sidePoints(after, side);
      quad([0, before.top + 0.6, before.z], a[0], b[0], [0, after.top + 0.6, after.z], paint.hood);
      quad(a[0], a[1], b[1], b[0], paint.shoulder);
      const lowerEdge = sections.filter(({ z }) => z >= before.z && z <= after.z)
        .reverse().map(station => sidePoints(station, side)[2]);
      surface([a[1], b[1], ...lowerEdge], paint.flank);
    }
  }

  function endPanel(z, color) {
    const end = section(z);
    const [topLeft, shoulderLeft, bottomLeft] = sidePoints(end, -1);
    const [topRight, shoulderRight, bottomRight] = sidePoints(end, 1);
    surface([bottomLeft, shoulderLeft, topLeft, [0, end.top + 0.6, z], topRight, shoulderRight, bottomRight], color);
  }
  endPanel(58, paint.nose);
  endPanel(-41, paint.rear);

  // Cabin with a swept windshield, low roof and sloping rear window.
  const cabin = [
    [17.9, -33], [28.2, -15], [28.5, 7], [17.9, 24]
  ].map(([y, z]) => ({ width: 16.5 - (y - 17.9) * 0.28, y, z }));
  for (let i = 1; i < cabin.length; i++) {
    const a = cabin[i - 1];
    const b = cabin[i];
    quad([-a.width, a.y, a.z], [a.width, a.y, a.z], [b.width, b.y, b.z], [-b.width, b.y, b.z],
      i === 2 ? paint.roof : paint.glass, i === 2 ? '' : 'coupe-glass');
  }
  for (const side of [-1, 1]) {
    const outline = cabin.map(({ width, y, z }) => [side * width, y, z]);
    quad(...outline, paint.sideGlass, 'coupe-glass coupe-side-window');
  }

  const endDetail = (x, y, w, h, z, color, detail) =>
    surface([[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]], color, detail);
  endDetail(-10, 5.3, 20, 2.9, 58.15, '#29363a', 'coupe-grille');
  endDetail(-3.2, 3.95, 6.4, 1.6, 58.25, '#c7cdc5', 'coupe-license');
  for (const x of [-15.8, 9.2]) {
    endDetail(x, 8.4, 6.6, 1.65, 58.18, '#cdded5', 'coupe-headlight');
    endDetail(x, 9.1, 6.6, 1.5, -41.18, '#a5544b', 'coupe-taillight');
  }

  function wheelFace(x, z) {
    const ring = (size, angle, plane) =>
      [plane, radius + size * Math.sin(angle), z + size * Math.cos(angle)];
    const direction = Math.sign(x);
    for (let i = 0; i < 16; i++) {
      const start = i * Math.PI / 8;
      const next = start + Math.PI / 8;
      for (const [outer, inner, shade] of [[7, 5.6, '#292f30'], [5.6, 5.1, '#434d4d'], [5.1, 4.55, '#a2b0ac']]) {
        quad(ring(outer, start, x), ring(outer, next, x), ring(inner, next, x), ring(inner, start, x), shade);
      }
    }

    const disk = Array.from({ length: 16 }, (_, i) => ring(4.56, i * Math.PI / 8, x - direction * 0.22));
    surface(disk, '#435454');
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5 - Math.PI / 2;
      quad(ring(1.2, angle - 0.27, x), ring(4.62, angle - 0.11, x),
        ring(4.62, angle + 0.11, x), ring(1.2, angle + 0.27, x), '#a8b7b2');
    }
    surface(Array.from({ length: 10 }, (_, i) => ring(1.45, i * Math.PI / 5, x + direction * 0.04)), '#899c98');
  }

  for (const z of wheelCenters) {
    for (const side of [-1, 1]) {
      const outer = side * 21.6;
      const inner = side * 17.4;
      const points = (x, angle) => [x, radius + radius * Math.sin(angle), z + radius * Math.cos(angle)];
      for (let i = 0; i < 16; i++) {
        const start = i * Math.PI / 8;
        const next = start + Math.PI / 8;
        quad(points(inner, start), points(outer, start), points(outer, next), points(inner, next), '#303535', 'coupe-tread');
      }
      if (useWebGL) {
        wheelFace(outer, z);
        continue;
      }
      const wheel = document.createElement('div');
      wheel.className = 'coupe-wheel';
      wheel.style.transform = `translate3d(${outer}px, -${radius}px, ${z}px) rotateY(${side * 90}deg) translate(-50%, -50%)`;
      wheel.append(document.createElement('span'));
      fragment.append(wheel);
    }
  }

  if (!useWebGL) {
    car.append(fragment);
    return null;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices3d, 3));
  const palettes = Object.fromEntries(Object.entries(colors).map(([mode, values]) =>
    [mode, new THREE.Float32BufferAttribute(values, 3)]));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.DoubleSide
  }));
  mesh.name = 'Maplewood coupe';
  mesh.renderOrder = 1;
  geometry.setAttribute('color', palettes.day);

  return {
    mesh,
    setMode(mode) { geometry.setAttribute('color', palettes[mode]); },
    fallback() { buildMapleCoupe(car, false); }
  };
}
