// Build Maplewood’s WebGL details from their shared model dimensions.
// Existing walls and roofs write depth so the canopies orbit with the house.
function createMaplewoodScene(world, coupe) {
  const THREE = globalThis.HouseThree;
  const scene = new THREE.Scene();
  scene.add(coupe.mesh);
  const canopies = world.querySelectorAll('.terrace-glass-roof, .upper-canopy-roof');
  const invertY = new THREE.Matrix4().makeScale(1, -1, 1);
  const identity = new THREE.Matrix4();
  const framePositions = [];
  const frameShades = [];
  const panePositions = [];
  const depthPositions = [];
  const detailPositions = [];
  const detailTones = [];

  function fromCss(node) {
    const transform = getComputedStyle(node).transform;
    const matrix = new DOMMatrix(transform === 'none' ? undefined : transform);
    return new THREE.Matrix4().fromArray(matrix.toFloat64Array()).premultiply(invertY).multiply(invertY);
  }

  function dimensions(node) {
    const value = property => parseFloat(node.style.getPropertyValue(`--${property}`));
    return ['w', 'h', 'd', 'x', 'y', 'z'].map(value);
  }

  function appendBox(positions, [width, height, depth, x, y, z], matrix = identity) {
    const indexed = new THREE.BoxGeometry(width, height, depth);
    const box = indexed.toNonIndexed();
    box.translate(x, -y, z).applyMatrix4(matrix);
    positions.push(...box.attributes.position.array);
    indexed.dispose();
    box.dispose();
  }

  function appendQuad(positions, corners, matrix) {
    for (const index of [0, 1, 2, 0, 2, 3]) {
      const point = new THREE.Vector3(...corners[index]).applyMatrix4(matrix);
      positions.push(point.x, point.y, point.z);
    }
  }

  for (const canopy of canopies) {
    const transform = fromCss(canopy);
    for (const piece of canopy.children) {
      const [width, height, depth, x, y, z] = dimensions(piece);
      if (piece.classList.contains('terrace-glass-panel')) {
        const top = -y + height / 2;
        const left = x - width / 2;
        const right = x + width / 2;
        const back = z - depth / 2;
        const front = z + depth / 2;
        appendQuad(panePositions, [[left, top, back], [left, top, front],
          [right, top, front], [right, top, back]], transform);
      } else {
        appendBox(framePositions, [width, height, depth, x, y, z], transform);
        // Each unindexed box has six vertices per face, in X/Y/Z pairs.
        for (const shade of [0.74, 0.82, 1, 0.60, 0.86, 0.70]) {
          for (let vertex = 0; vertex < 6; vertex++) frameShades.push(shade);
        }
      }
    }
  }

  // Batch opaque trim, furniture and rails. Their CSS remains the fallback.
  // Tone order follows BoxGeometry's +X/-X, +Y/-Y, +Z/-Z faces.
  const paintedTrim = ['trimEdge', 'trimEdge', 'casing', 'trimEdge', 'trim', 'trim'];
  const slateChair = Array(6).fill('furnitureTop');
  const metal = Array(6).fill('furnitureMetal');
  const foundation = ['stone', 'stoneShade', 'stoneLight', 'stoneShade', 'stone', 'stone'];
  const batches = [
    ['.terrace-guardrail > .cuboid, .maple-carport > [class*="upper-terrace-"]:not(.upper-terrace-deck)', paintedTrim],
    ['.story-fascia, .maple-corner-board', paintedTrim],
    ['.story-cap', ['trim', 'trim', 'casing', 'trimEdge', 'casing', 'trim']],
    ['.story-sill', ['trimEdge', 'trimEdge', 'casing', 'trimEdge', 'trimEdge', 'trimEdge']],
    ['.house-foundation, .maple-corner-base', foundation],
    ['.patio-furniture-set .table-leg, .patio-furniture-set .chair-leg, .patio-furniture-set .chair-back-post', metal],
    ['.patio-furniture-set .chair-back-slat', slateChair],
    ['.patio-furniture-set .patio-chair', ['furnitureMetal', 'furnitureMetal', 'furnitureCushion', 'furnitureMetal', 'furnitureMetal', 'furnitureMetal']],
    ['.patio-furniture-set .patio-table-slat, .patio-furniture-set .patio-table-apron',
      ['furnitureEdge', 'furnitureEdge', 'furnitureTop', 'furnitureEdge', 'furnitureEdge', 'furnitureEdge']]
  ];
  const batched = new Set();
  for (const [selector, tones] of batches) {
    for (const part of world.querySelectorAll(selector)) {
      batched.add(part);
      appendBox(detailPositions, dimensions(part));
      for (const tone of tones) {
        for (let vertex = 0; vertex < 6; vertex++) detailTones.push(tone);
      }
    }
  }

  for (const solid of world.querySelectorAll(
    '.main-house, .yard-base, .back-deck, .maple-carport > .cuboid, ' +
    '.terrace-veranda-assembly > .cuboid, .patio-furniture-set > .cuboid'
  )) {
    if (!batched.has(solid)) appendBox(depthPositions, dimensions(solid));
  }
  for (const roof of world.querySelectorAll('.roof-plane')) {
    appendBox(depthPositions, [roof.offsetWidth, roof.offsetHeight, 4, 0, 0, -2], fromCss(roof));
  }
  for (const gable of world.querySelectorAll('.gable-triangle')) {
    const width = gable.offsetWidth / 2;
    const height = gable.offsetHeight / 2;
    const transform = fromCss(gable);
    for (const corner of [[-width, -height, 0], [width, -height, 0], [0, height, 0]]) {
      const point = new THREE.Vector3(...corner).applyMatrix4(transform);
      depthPositions.push(point.x, point.y, point.z);
    }
  }

  function mesh(positions, material) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const part = new THREE.Mesh(geometry, material);
    scene.add(part);
    return part;
  }

  mesh(depthPositions, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }));
  const details = mesh(detailPositions, new THREE.MeshBasicMaterial({ vertexColors: true }));
  details.renderOrder = 1;
  const frame = mesh(framePositions, new THREE.MeshBasicMaterial({ vertexColors: true }));
  frame.renderOrder = 1;
  const panes = mesh(panePositions, new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true
  }));

  const framePalette = { day: '#a2b0b0', night: '#667980', blueprint: '#3b93af' };
  const glassPalette = {
    day: ['#d5e8e9', '#91b9c2', '#a5c9cd'],
    night: ['#a3bcc3', '#5b7d91', '#82a1ae'],
    blueprint: ['#168fb3', '#168fb3', '#168fb3']
  };
  const palettes = {};
  for (const mode of Object.keys(framePalette)) {
    const metal = new THREE.Color(framePalette[mode]);
    const colors = glassPalette[mode].map(value => new THREE.Color(value));
    palettes[mode] = {
      frame: new THREE.Float32BufferAttribute(frameShades.flatMap(shade =>
        [metal.r * shade, metal.g * shade, metal.b * shade]), 3),
      pane: new THREE.Float32BufferAttribute(Array.from({ length: panePositions.length / 3 }, (_, i) => {
        const color = colors[[0, 1, 2, 0, 2, 1][i % 6]];
        return [color.r, color.g, color.b];
      }).flat(), 3)
    };
  }

  world.classList.add('webgl-maplewood');
  return {
    scene,
    setMode(mode) {
      coupe.setMode(mode);
      const style = getComputedStyle(world);
      const furniture = getComputedStyle(world.querySelector('.patio-furniture-set'));
      const stone = new THREE.Color(style.getPropertyValue('--foundation-stone').trim());
      const tones = {
        trimEdge: new THREE.Color(style.getPropertyValue('--maple-trim-edge').trim()),
        casing: new THREE.Color(style.getPropertyValue('--casing-white').trim()),
        trim: new THREE.Color(style.getPropertyValue('--wall-trim').trim()),
        stone,
        stoneLight: stone.clone().lerp(new THREE.Color('#eee6d4'), 0.12),
        stoneShade: stone.clone().lerp(new THREE.Color('#2e342a'), 0.22),
        furnitureTop: new THREE.Color(furniture.getPropertyValue('--terrace-table-finish').trim()),
        furnitureEdge: new THREE.Color(furniture.getPropertyValue('--terrace-table-edge').trim()),
        furnitureMetal: new THREE.Color(furniture.getPropertyValue('--terrace-metal').trim()),
        furnitureCushion: new THREE.Color(furniture.getPropertyValue('--terrace-cushion').trim())
      };
      const blueprintColor = new THREE.Color('#3d8da3');
      details.geometry.setAttribute('color', new THREE.Float32BufferAttribute(detailTones.flatMap(tone =>
        (mode === 'blueprint' ? blueprintColor : tones[tone]).toArray()), 3));
      frame.geometry.setAttribute('color', palettes[mode].frame);
      panes.geometry.setAttribute('color', palettes[mode].pane);
      panes.material.opacity = mode === 'blueprint' ? 0.10 : mode === 'night' ? 0.20 : 0.25;
    },
    fallback() {
      world.classList.remove('webgl-maplewood');
      coupe.fallback();
    }
  };
}
