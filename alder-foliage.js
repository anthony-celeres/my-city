// Alder Row supplies a single terrain-aware foliage mesh to the viewer.
function createAlderFoliage({ foliagePanels, occluders, trunk }, world, useWebGL) {
  const THREE = globalThis.HouseThree;
  function showCssFoliage() {
    trunk.hidden = false;
    const fallback = document.createDocumentFragment();
    for (const { style, dayColor, nightColor } of foliagePanels) {
      const panel = document.createElement('div');
      panel.className = 'face alder-leaf-panel';
      Object.assign(panel.style, style);
      panel.style.setProperty('--leaf-day', `rgb(${dayColor.join(', ')})`);
      panel.style.setProperty('--leaf-night', `rgb(${nightColor.join(', ')})`);
      fallback.append(panel);
    }
    world.append(fallback);
  }

  if (!useWebGL) {
    showCssFoliage();
    return null;
  }

  const scene = new THREE.Scene();

  const positions = [];
  const colors = { day: [], night: [], blueprint: [] };
  const color = new THREE.Color();
  function addSurface(vertices, day, night) {
    positions.push(...vertices.flat());
    for (const [mode, rgb] of [['day', day], ['night', night], ['blueprint', [32, 73, 100]]]) {
      color.setRGB(...rgb.map(channel => channel / 255), THREE.SRGBColorSpace);
      for (let index = 0; index < vertices.length; index++) colors[mode].push(color.r, color.g, color.b);
    }
  }

  for (const { vertices, dayColor, nightColor } of foliagePanels) {
    addSurface(vertices, dayColor, nightColor);
  }

  // Draw the house and site into the depth buffer only, so they can hide foliage.
  const depthPositions = [];
  for (const { material, width, height, depth, x, y, z, pitch } of occluders) {
    if (material === 'alder-gables') {
      const halfWidth = width / 2;
      const halfDepth = depth / 2;
      const base = y - height / 2;
      const peak = y + height / 2;
      depthPositions.push(
        x + halfWidth, base, z + halfDepth, x + halfWidth, base, z - halfDepth, x + halfWidth, peak, z,
        x - halfWidth, base, z - halfDepth, x - halfWidth, base, z + halfDepth, x - halfWidth, peak, z
      );
      continue;
    }
    const indexed = new THREE.BoxGeometry(width, height, depth);
    const box = indexed.toNonIndexed();
    box.rotateX(-pitch * Math.PI / 180);
    box.translate(x, y, z);
    if (material === 'alder-trunk') {
      const { position } = box.attributes;
      // BoxGeometry stores the two X-facing sides first. Match their CSS shade.
      for (const [start, day, night] of [[0, [89, 71, 56], [43, 45, 61]], [12, [108, 81, 58], [51, 49, 62]]]) {
        const end = start === 0 ? 12 : position.count;
        const vertices = Array.from({ length: end - start }, (_, i) => {
          const index = start + i;
          return [position.getX(index), position.getY(index), position.getZ(index)];
        });
        addSurface(vertices, day, night);
      }
    } else {
      depthPositions.push(...box.attributes.position.array);
    }
    indexed.dispose();
    box.dispose();
  }
  const colorAttributes = Object.fromEntries(Object.entries(colors).map(([mode, values]) =>
    [mode, new THREE.Float32BufferAttribute(values, 3)]));
  const leaves = new THREE.BufferGeometry();
  leaves.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  leaves.setAttribute('color', colorAttributes.day);
  const foliage = new THREE.Mesh(leaves, new THREE.MeshBasicMaterial({ vertexColors: true }));
  foliage.renderOrder = 1;
  scene.add(foliage);

  const depth = new THREE.BufferGeometry();
  depth.setAttribute('position', new THREE.Float32BufferAttribute(depthPositions, 3));
  scene.add(new THREE.Mesh(depth, new THREE.MeshBasicMaterial({ colorWrite: false })));

  trunk.hidden = true;
  return {
    scene,
    setMode(mode) { leaves.setAttribute('color', colorAttributes[mode]); },
    fallback: showCssFoliage
  };
}
