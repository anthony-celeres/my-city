// One WebGL renderer and camera for the house selector. Model builders return
// a Three.js scene plus optional lighting and CSS-fallback hooks.
function createHouseRenderer(stage, rig) {
  const THREE = globalThis.HouseThree;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return null;
  }

  const houses = new Map();
  const canvas = renderer.domElement;
  canvas.className = 'house-renderer-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  stage.after(canvas);

  const camera = new THREE.PerspectiveCamera(45, 1, 1, 4000);
  const invertY = new THREE.Matrix4().makeScale(1, -1, 1);
  const rotationY = new THREE.Matrix4();
  const rotationZ = new THREE.Matrix4();
  const uniformScale = new THREE.Vector3();
  const radians = Math.PI / 180;
  const settleMs = 180;
  let width = 0;
  let height = 0;
  let bufferDirty = true;
  let ratio = 0;
  let frame = 0;
  let settleTimer = 0;
  let lastMotion = -Infinity;
  let pose;
  let transitioning = false;
  let active = true;
  let selected;

  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    const css = getComputedStyle(stage);
    const distance = parseFloat(css.perspective);
    const [originX, originY] = css.perspectiveOrigin.split(' ').map(parseFloat);
    camera.position.set(originX - width / 2, height / 2 - originY, distance);
    camera.fov = 2 * Math.atan(height / (2 * distance)) * 180 / Math.PI;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = 1 - 2 * originX / width;
    camera.projectionMatrix.elements[9] = 2 * originY / height - 1;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    bufferDirty = true;
    queueDraw();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(stage);

  function restoreResolution() {
    settleTimer = 0;
    const remaining = settleMs - (performance.now() - lastMotion);
    if (remaining > 0) {
      settleTimer = setTimeout(restoreResolution, remaining);
    } else {
      queueDraw();
    }
  }

  function draw(interpolatedTransform, inMotion = false) {
    if (!active || !selected || !width || !height) return;
    // At 2× DPI, drawing at 1× during orbit cuts fill work by more than half
    // compared with the 1.5× still-image buffer.
    const nextRatio = Math.min(window.devicePixelRatio || 1, inMotion ? 1 : 1.5);
    if (bufferDirty || ratio !== nextRatio) {
      bufferDirty = false;
      ratio = nextRatio;
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
    }

    const body = document.body.classList;
    const mode = body.contains('mode-blueprint') ? 'blueprint' : body.contains('theme-night') ? 'night' : 'day';
    if (mode !== selected.mode) {
      selected.mode = mode;
      selected.setMode?.(mode);
    }

    const matrix = selected.scene.matrix;
    if (interpolatedTransform === undefined && pose) {
      // Convert Y-down CSS rotation angles directly during drag and turntable.
      matrix.makeRotationX(-pose.rx * radians)
        .multiply(rotationY.makeRotationY(pose.ry * radians))
        .multiply(rotationZ.makeRotationZ(-pose.rz * radians))
        .scale(uniformScale.setScalar(pose.scale));
    } else {
      // Preset transitions interpolate on the CSS rig, so sample them only
      // while that transition is running.
      const cssMatrix = new DOMMatrix(interpolatedTransform && interpolatedTransform !== 'none' ? interpolatedTransform : undefined);
      matrix.fromArray(cssMatrix.toFloat64Array()).premultiply(invertY).multiply(invertY);
    }
    selected.scene.matrixWorldNeedsUpdate = true;
    renderer.render(selected.scene, camera);
  }

  function queueDraw() {
    if (!active || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (selected) {
        const stillMoving = performance.now() - lastMotion < settleMs;
        draw(transitioning ? getComputedStyle(rig).transform : undefined, transitioning || stillMoving);
      }
      if (transitioning && selected) queueDraw();
    });
  }

  for (const event of ['transitionrun', 'transitionend', 'transitioncancel']) {
    rig.addEventListener(event, ({ propertyName }) => {
      if (propertyName !== 'transform') return;
      transitioning = event === 'transitionrun';
      queueDraw();
    });
  }

  canvas.addEventListener('webglcontextlost', () => {
    active = false;
    cancelAnimationFrame(frame);
    clearTimeout(settleTimer);
    observer.disconnect();
    canvas.hidden = true;
    for (const house of houses.values()) house.fallback?.();
  });

  return {
    register(id, house) {
      house.scene.matrixAutoUpdate = false;
      houses.set(id, house);
    },
    select(id) {
      const next = houses.get(id);
      if (active && selected !== next) renderer.clear();
      selected = next;
      canvas.hidden = !active || !selected;
    },
    update(nextPose) {
      if (!active || !selected) return;
      if (nextPose) pose = nextPose;
      if (nextPose && rig.classList.contains('is-dragging')) {
        lastMotion = performance.now();
        if (!settleTimer) settleTimer = setTimeout(restoreResolution, settleMs);
        draw(undefined, true);
      } else {
        queueDraw();
      }
    }
  };
}
