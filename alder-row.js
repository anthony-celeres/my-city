// Dimensions and coordinates are in meters. Positive Z faces the street.
function buildAlderRow(world) {
  const unit = 22;
  const occluders = [];
  const foliagePanels = [];

  const grade = 2.9;
  const faces = ['front', 'back', 'left', 'right', 'top', 'bottom'];

  function box(material, [width, height, depth], [x, bottom, z], pitch = 0) {
    const solid = document.createElement('div');
    solid.className = `cuboid ${material}`;
    occluders.push({ material, width: width * unit, height: height * unit, depth: depth * unit,
      x: x * unit, y: (bottom + height / 2 - grade) * unit, z: z * unit, pitch });
    const coordinates = { w: width, h: height, d: depth, x, y: grade - bottom - height / 2, z };
    for (const [key, value] of Object.entries(coordinates)) {
      solid.style.setProperty(`--${key}`, `${value * unit}px`);
    }
    solid.style.setProperty('--pitch', `${pitch}deg`);
    for (const side of faces) {
      const face = document.createElement('div');
      face.className = `face face-${side}`;
      solid.append(face);
    }
    world.append(solid);
    return solid;
  }

  function opening(material, [width, height], [x, sill, z], side = false) {
    const casing = side ? [0.10, height + 0.16, width + 0.16] : [width + 0.16, height + 0.16, 0.10];
    const inset = side ? [0.13, height, width] : [width, height, 0.13];
    box('alder-trim', casing, [x, sill - 0.08, z]);
    box(material, inset, [x, sill, z]);
    if (material === 'alder-glass') {
      box('alder-trim', side ? [0.23, 0.09, width + 0.24] : [width + 0.24, 0.09, 0.23], [x, sill - 0.09, z]);
    }
  }

  const shrubGreen = [77, 100, 58];
  const leafGreen = [89, 116, 67];
  const leafShade = [77, 104, 60];
  const leafHighlight = [100, 126, 72];
  const nightTint = [16, 29, 64];
  const nightTintOpacity = 160 / 255;

  // Join rings with flat trapezoids so the foliage is closed from every angle.
  function foliage(x, z, bottom, height, radius, color) {
    const sides = 14;
    const halfAngle = Math.PI / sides;
    const profile = [[0, 0], [0.08, 0.55], [0.23, 0.88], [0.43, 1], [0.62, 0.96], [0.80, 0.76], [0.94, 0.43], [1, 0]];
    for (let band = 1; band < profile.length; band++) {
      const [low, lowerWidth] = profile[band - 1];
      const [high, upperWidth] = profile[band];
      const lowerRadius = radius * lowerWidth;
      const upperRadius = radius * upperWidth;
      const lowerDepth = lowerRadius * Math.cos(halfAngle);
      const upperDepth = upperRadius * Math.cos(halfAngle);
      const rise = height * (high - low);
      const tilt = Math.atan2(lowerDepth - upperDepth, rise);
      const width = 2 * Math.max(lowerRadius, upperRadius) * Math.sin(halfAngle);
      const topInset = 50 * (1 - upperWidth / Math.max(lowerWidth, upperWidth));
      const bottomInset = 50 * (1 - lowerWidth / Math.max(lowerWidth, upperWidth));
      for (let side = 0; side < sides; side++) {
        const angle = side * 2 * halfAngle;
        const panelWidth = `${width * unit}px`;
        const panelHeight = `${Math.hypot(rise, lowerDepth - upperDepth) * unit}px`;
        const panelTransform = `translate3d(${x * unit}px, ${(grade - bottom - height * (high + low) / 2) * unit}px, ${z * unit}px) rotateY(${angle}rad) translateZ(${(lowerDepth + upperDepth) / 2 * unit}px) rotateX(${tilt}rad) translate(-50%, -50%)`;
        const panelClipPath = `polygon(${topInset}% 0, ${100 - topInset}% 0, ${100 - bottomInset}% 100%, ${bottomInset}% 100%)`;
        // Bake the former brightness filter and night overlay into solid colors.
        const light = 0.86 + 0.13 * Math.cos(angle - 0.7) + band * 0.034;
        const dayColor = color.map(channel => Math.round(channel * light));
        const nightColor = color.map((channel, index) => {
          const tinted = channel * (1 - nightTintOpacity) + nightTint[index] * nightTintOpacity;
          return Math.round(tinted * light * 0.57);
        });
        const centerY = (bottom + height * (high + low) / 2 - grade) * unit;
        // Match the CSS trapezoid using the ends of its upper and lower rings.
        function corners(radius, y) {
          return [-1, 1].map(direction => {
            const azimuth = angle + direction * halfAngle;
            return [x * unit + radius * unit * Math.sin(azimuth),
              y, z * unit + radius * unit * Math.cos(azimuth)];
          });
        }
        const [topLeft, topRight] = corners(upperRadius, centerY + rise * unit / 2);
        const [bottomLeft, bottomRight] = corners(lowerRadius, centerY - rise * unit / 2);
        foliagePanels.push({
          vertices: [topLeft, bottomLeft, topRight, topRight, bottomLeft, bottomRight],
          dayColor, nightColor,
          style: { width: panelWidth, height: panelHeight, transform: panelTransform, clipPath: panelClipPath }
        });
      }
    }
  }

  box('alder-earth', [18, 0.55, 22], [0, -0.55, 0]);
  box('alder-lawn', [18, 0.06, 18], [0, 0, -2]);
  box('alder-road', [18, 0.05, 2.45], [0, -0.05, 9.775]);
  box('alder-paving', [18, 0.13, 1.55], [0, 0, 7.775]);
  box('alder-curb', [13.3, 0.16, 0.14], [-2.35, 0, 8.62]);
  box('alder-curb', [1.7, 0.16, 0.14], [8.15, 0, 8.62]);
  box('alder-drive', [3, 0.12, 0.8], [5.8, -0.03, 8.81], -9);
  box('alder-drive', [3, 0.08, 7.9], [5.8, 0.06, 3.05]);
  box('alder-paving', [1.25, 0.08, 3], [2.15, 0.06, 5.5]);
  box('alder-paving', [4.4, 0.14, 2.45], [-1.1, 0.06, -7.025]);

  // 9.2 × 7.6 m footprint. Upper wall plate at 5.75 m, ridge at 7.4 m.
  box('alder-concrete', [9.2, 0.25, 7.6], [-0.8, 0, -2]);
  box('alder-stone', [9.2, 2.8, 7.6], [-0.8, 0.25, -2]);
  box('alder-siding', [9.2, 2.7, 7.6], [-0.8, 3.05, -2]);
  box('alder-trim', [9.28, 0.12, 7.68], [-0.8, 3.0, -2]);
  box('alder-gables', [9.19, 1.65, 7.6], [-0.8, 5.75, -2]);
  const roofAngle = Math.atan2(1.65, 3.8);
  const roofRun = 4.1;
  const roofDepth = roofRun / Math.cos(roofAngle);
  for (const side of [-1, 1]) {
    box('alder-roof', [9.88, 0.16, roofDepth],
      [-0.8, 7.4 - roofRun / 2 * Math.tan(roofAngle) - 0.08, -2 + side * roofRun / 2],
      -side * roofAngle * 180 / Math.PI);
  }
  box('alder-roof', [9.9, 0.11, 0.19], [-0.8, 7.4, -2]);
  box('alder-stone', [0.62, 1.4, 0.68], [-3.85, 6.3, -3.65]);
  box('alder-concrete', [0.76, 0.12, 0.82], [-3.85, 7.7, -3.65]);

  for (const x of [-3.56, -0.8, 1.96]) {
    opening('alder-glass', [1.42, 1.26], [x, 3.85, 1.81]);
    opening('alder-glass', [1.42, 1.26], [x, 3.85, -5.81]);
  }
  // Project the living-room bay 600 mm from the main wall.
  box('alder-concrete', [4.0, 0.25, 0.65], [-2.42, 0, 2.1]);
  box('alder-stone', [4.0, 2.37, 0.65], [-2.42, 0.25, 2.1]);
  box('alder-roof', [4.27, 0.12, 0.86], [-2.42, 2.59, 2.14], -12);
  for (const x of [-3.38, -1.46]) {
    opening('alder-glass', [1.56, 1.39], [x, 0.92, 2.43]);
  }
  for (const x of [-5.41, 3.81]) {
    for (const z of [-0.25, -3.7]) {
      opening('alder-glass', [1.2, 1.2], [x, 1.02, z], true);
      opening('alder-glass', [1.2, 1.2], [x, 3.88, z], true);
    }
  }
  opening('alder-glass', [1.3, 1.2], [2.1, 1.05, -5.81]);
  opening('alder-glass', [2.35, 2.08], [-1.1, 0.25, -5.81]);
  opening('alder-door', [0.94, 2.08], [2.15, 0.36, 1.81]);

  // Two 160 mm risers lead from the path to the covered entry.
  box('alder-concrete', [2.32, 0.16, 2.20], [2.15, 0.06, 2.9]);
  box('alder-concrete', [2.32, 0.16, 1.88], [2.15, 0.22, 2.74]);
  box('alder-roof', [2.60, 0.14, 2.18], [2.15, 2.81, 2.8], -10);
  box('alder-trim', [2.38, 0.19, 0.16], [2.15, 2.55, 3.55]);
  for (const x of [1.13, 3.17]) {
    box('alder-trim', [0.17, 2.24, 0.17], [x, 0.38, 3.55]);
  }
  box('alder-lamp', [0.15, 0.31, 0.14], [2.95, 1.8, 1.89]);
  box('alder-lamp', [0.15, 0.31, 0.14], [0.35, 1.8, -5.89]);

  box('alder-mulch', [4.32, 0.04, 1.05], [-2.44, 0.06, 2.96]);
  const shrubs = [
    [-4.05, 2.96, 0.64, 0.43],
    [-3.43, 3.20, 0.39, 0.29],
    [-2.66, 2.82, 0.54, 0.40],
    [-2.00, 3.17, 0.36, 0.28],
    [-1.24, 2.98, 0.68, 0.48]
  ];
  for (const [x, z, height, radius] of shrubs) {
    foliage(x, z, 0.08, height, radius, shrubGreen);
  }
  const trunk = box('alder-trunk', [0.23, 2.81, 0.23], [-6.6, 0.06, 4.5]);
  foliage(-6.65, 4.50, 1.95, 2.95, 1.23, leafGreen);
  foliage(-7.32, 4.44, 1.92, 2.16, 0.85, leafShade);
  foliage(-5.99, 4.84, 2.10, 2.08, 0.91, leafHighlight);
  foliage(-6.72, 3.83, 2.25, 2.30, 0.87, leafGreen);
  box('alder-trim', [0.10, 0.91, 0.10], [2.7, 0.06, 6.47]);
  box('alder-canopy', [0.29, 0.24, 0.48], [2.7, 0.95, 6.47]);
  return { occluders, foliagePanels, trunk };
}
