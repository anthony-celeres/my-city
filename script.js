/**
 * MAPLEWOOD COTTAGE // 3D RESIDENTIAL HOME CONTROLLER
 * Handles 3D camera transforms, architectural elevations (Top, Front, Left, Right, Back),
 * mouse/touch drag orbit, day/cozy-night lighting, and CAD blueprint modes.
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM References
  const cameraRig = document.getElementById('cameraRig');
  const viewport = document.getElementById('viewport');
  const activeViewText = document.getElementById('activeViewText');
  const angleReadout = document.getElementById('angleReadout');
  const viewButtons = document.querySelectorAll('.view-btn');
  
  // HUD Drawer Elements
  const intelTitle = document.getElementById('intelTitle');
  const intelDesc = document.getElementById('intelDesc');
  const specElevation = document.getElementById('specElevation');
  const specFeature = document.getElementById('specFeature');
  const specHeading = document.getElementById('specHeading');

  // Utility Controls
  const btnTheme = document.getElementById('btnTheme');
  const btnBlueprint = document.getElementById('btnBlueprint');
  const btnAutoRotate = document.getElementById('btnAutoRotate');
  const btnReset = document.getElementById('btnReset');

  // Camera State
  let rx = -24;   // Pitch (X-rotation in degrees)
  let ry = 42;    // Yaw (Y-rotation in degrees)
  let rz = 0;     // Roll
  let scale = 1.15; // Zoom scale factor suited for residential proportions

  // Interaction State
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let startRx = rx;
  let startRy = ry;
  let autoRotateActive = false;
  let autoRotateAnimId = null;
  let dragFrame = 0;
  let lastAngleReadout = '';
  let alderFit = 1;

  // View Presets Configuration for the House
  const VIEW_PRESETS = {
    iso: {
      name: '3D ISOMETRIC',
      rx: -24,
      ry: 42,
      scale: 1.15,
      title: 'PERSPECTIVE ISOMETRIC',
      desc: '3-axis axonometric perspective of the two-storey craftsman home, showcasing the luxury inground swimming pool with sun loungers on the west lawn, gabled roofline, horizontal belly-band floor divider, rooftop chimney, open carport with a rooftop terrace, and covered glass terrace.',
      elevation: '1 m = 22 CSS px',
      feature: '8.5 m ridge height',
      heading: 'Pitch: -24° / Yaw: 42°'
    },
    front: {
      name: 'FRONT ELEVATION',
      rx: 0,
      ry: 0,
      scale: 1.25,
      title: 'FRONT ELEVATION (SOUTH)',
      desc: 'Two 2.95 m storeys frame a covered porch with a 1.00 × 2.09 m entry. An open carport connects directly to the driveway, with a terrace above.',
      elevation: 'Front Facade',
      feature: 'Two-Storey Entry & Porch',
      heading: '0° (Direct South)'
    },
    left: {
      name: 'LEFT ELEVATION',
      rx: 0,
      ry: 90,
      scale: 1.25,
      title: 'LEFT ELEVATION (WEST & POOL)',
      desc: 'The west gable overlooks the 3.6 × 6.7 m pool. A 1.1 m-wide corner stair descends from the sun deck to the 1.4 m deep floor.',
      elevation: 'West Facade & Pool',
      feature: 'Swimming Pool, Sun Deck & Chimney',
      heading: '90° (West Elevation)'
    },
    right: {
      name: 'RIGHT ELEVATION',
      rx: 0,
      ry: -90,
      scale: 1.25,
      title: 'RIGHT ELEVATION (EAST)',
      desc: 'A 4.9 × 6.1 m upper terrace has a glazed canopy and two outer carport columns. Access is from the second floor. The coupe parks underneath in the open carport.',
      elevation: 'East Facade',
      feature: 'Open Carport & Upper Terrace',
      heading: '-90° (East Elevation)'
    },
    back: {
      name: 'BACK ELEVATION',
      rx: 0,
      ry: 180,
      scale: 1.25,
      title: 'BACK ELEVATION (NORTH)',
      desc: 'North facade displaying the extended raised hardwood terrace with glass veranda roof canopy, outdoor dining set, modern sliding glass patio doors, and upper floor bedroom windows.',
      elevation: 'North Facade',
      feature: 'Glass Veranda, Dining Set & Deck',
      heading: '180° (Direct North)'
    },
    top: {
      name: 'TOP ROOF PLAN',
      rx: -90,
      ry: 0,
      scale: 1.05,
      title: 'TOP ROOF PLAN (SITE / NADIR)',
      desc: 'Direct overhead roof plan view displaying the swimming pool and sun deck on the west lawn, covered glass terrace on the north deck, shingle slopes, central ridge cap, rooftop chimney stack, glass skylight, green lawn, stone path, and driveway layout.',
      elevation: 'Overhead Nadir',
      feature: 'Gable Shingle Roof, Pool & Site Plan',
      heading: 'Nadir 90° Overhead'
    }
  };

  const houseSelect = document.getElementById('houseSelect');
  const alderWorld = document.getElementById('alderWorld');
  const maplewoodWorld = document.getElementById('world');
  const houseRenderer = createHouseRenderer(document.getElementById('stage'), cameraRig);
  const coupe = buildMapleCoupe(document.getElementById('mapleCoupe'), Boolean(houseRenderer));
  const alderFoliage = createAlderFoliage(buildAlderRow(alderWorld), alderWorld, Boolean(houseRenderer));
  if (houseRenderer) {
    houseRenderer.register('alder', alderFoliage);
    houseRenderer.register('maplewood', createMaplewoodScene(maplewoodWorld, coupe));
  }
  const alderViews = {
    iso: 'A two-story house with warm white siding and buff stone on a 324 m² lot. The ridge is 7.4 m above grade.',
    front: 'A 0.94 × 2.08 m entry door opens onto a covered porch reached by two 160 mm steps.',
    left: 'Stacked living room and bedroom windows sit beneath the west gable.',
    right: 'A 3 m driveway runs alongside the house beneath the east gable.',
    back: 'A 2.35 m sliding door opens onto the paved backyard patio.',
    top: 'The 9.2 × 7.6 m house footprint sits on an 18 × 18 m lot bordered by a sidewalk and street.'
  };
  const presetButtons = Array.from(viewButtons);
  const originalTooltips = presetButtons.map(button => button.title);
  const compass = document.querySelectorAll('.compass-pt');
  const originalCompass = Array.from(compass, point => point.textContent);
  const alderCompass = ['N (BACKYARD)', 'S (STREET)', 'W (SIDE YARD)', 'E (DRIVEWAY)'];

  function isAlder() {
    return houseSelect.value === 'alder';
  }

  function selectHouse() {
    const alder = isAlder();
    alderWorld.hidden = !alder;
    maplewoodWorld.hidden = alder;
    houseRenderer?.select(houseSelect.value);
    document.getElementById('projectSubtitle').textContent = alder
      ? '9.2 × 7.6 m house · 18 × 18 m lot'
      : '9.1 × 6.8 m main house · 21.8 × 19.1 m lot';
    document.getElementById('houseStyle').textContent = alder ? 'STONE & LAP SIDING' : 'CRAFTSMAN HOME';
    document.getElementById('houseDetailLabel').textContent = 'MODEL SCALE';
    document.getElementById('houseDetail').textContent = '1 m = 22 CSS px';
    presetButtons.forEach((button, index) => {
      button.title = alder ? VIEW_PRESETS[button.dataset.view].name : originalTooltips[index];
    });
    compass.forEach((point, index) => {
      point.textContent = (alder ? alderCompass : originalCompass)[index];
    });
    setView('iso');
  }

  /**
   * Applies current camera transforms to the 3D rig
   */
  function applyCameraTransform() {
    let displayRy = Math.round(ry % 360);
    if (displayRy < 0) displayRy += 360;

    const fit = isAlder() ? alderFit : 1;
    const displayScale = scale * fit;
    cameraRig.style.transform = `scale3d(${displayScale}, ${displayScale}, ${displayScale}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
    houseRenderer?.update({ rx, ry, rz, scale: displayScale });
    const readout = `RX: ${Math.round(rx)}° RY: ${displayRy}°`;
    if (readout !== lastAngleReadout) {
      lastAngleReadout = readout;
      angleReadout.textContent = readout;
    }
  }

  /**
   * Switches to an architectural view preset
   */
  function setView(viewKey) {
    const preset = VIEW_PRESETS[viewKey];
    if (!preset) return;

    if (autoRotateActive) toggleAutoRotate(false);

    rx = isAlder() && viewKey === 'iso' ? -33 : preset.rx;
    ry = preset.ry;
    rz = 0;
    scale = preset.scale;

    cameraRig.classList.remove('is-dragging');
    applyCameraTransform();

    viewButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewKey);
    });

    activeViewText.textContent = preset.name;
    const alder = isAlder();
    intelTitle.textContent = alder ? preset.name : preset.title;
    intelDesc.textContent = alder ? alderViews[viewKey] : preset.desc;
    specElevation.textContent = alder ? '1 m = 22 CSS px' : preset.elevation;
    specFeature.textContent = alder ? 'Alder Row' : preset.feature;
    specHeading.textContent = alder ? `Pitch: ${rx}° / Yaw: ${ry}°` : preset.heading;
  }

  // Bind Preset Buttons
  viewButtons.forEach(btn => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  // Pointer / Mouse Drag Orbit Interaction
  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.view-presets-bar') || e.target.closest('.app-header') || e.target.closest('.view-intel-card')) {
      return;
    }

    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    startRx = rx;
    startRy = ry;

    if (autoRotateActive) toggleAutoRotate(false);
    cameraRig.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    const sensitivity = 0.45;
    ry = startRy + (dx * sensitivity);
    rx = startRx - (dy * sensitivity);

    // Clamp pitch between -90° (top view) and 30° (ground upward angle)
    rx = Math.max(-90, Math.min(30, rx));

    if (dragFrame) return;
    dragFrame = requestAnimationFrame(() => {
      dragFrame = 0;
      applyCameraTransform();

      if (activeViewText.textContent !== 'FREE ORBIT 3D') {
        activeViewText.textContent = 'FREE ORBIT 3D';
        viewButtons.forEach(btn => btn.classList.remove('active'));
        intelTitle.textContent = 'INTERACTIVE FREE ORBIT';
        intelDesc.textContent = 'Freely inspecting the home in 3D. Click any preset view button below to return to standard architectural elevations.';
        specFeature.textContent = 'Free Camera Inspection';
      }
      specHeading.textContent = `Pitch: ${Math.round(rx)}° / Yaw: ${Math.round(ry)}°`;
    });
  });

  function stopDragging() {
    if (!isDragging) return;
    isDragging = false;
    if (dragFrame) {
      cancelAnimationFrame(dragFrame);
      dragFrame = 0;
      applyCameraTransform();
    }
    cameraRig.classList.remove('is-dragging');
  }

  window.addEventListener('pointerup', stopDragging);
  window.addEventListener('pointercancel', stopDragging);

  // Mouse Wheel Zoom
  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomDelta = e.deltaY * -0.0012;
    scale = Math.min(2.5, Math.max(0.5, scale + zoomDelta));
    cameraRig.classList.add('is-dragging');
    applyCameraTransform();
  }, { passive: false });

  // Turntable Auto-Rotation
  function toggleAutoRotate(state) {
    autoRotateActive = state !== undefined ? state : !autoRotateActive;
    btnAutoRotate.classList.toggle('active-toggle', autoRotateActive);

    if (autoRotateActive) {
      cameraRig.classList.add('is-dragging');
      function orbitTick() {
        if (!autoRotateActive) return;
        ry = (ry + 0.35) % 360;
        applyCameraTransform();
        autoRotateAnimId = requestAnimationFrame(orbitTick);
      }
      autoRotateAnimId = requestAnimationFrame(orbitTick);
    } else {
      if (autoRotateAnimId) {
        cancelAnimationFrame(autoRotateAnimId);
        autoRotateAnimId = null;
      }
      cameraRig.classList.remove('is-dragging');
    }
  }

  btnAutoRotate.addEventListener('click', () => toggleAutoRotate());

  // Day / Cozy Night Lighting Mode Toggle
  btnTheme.addEventListener('click', () => {
    const isNight = document.body.classList.toggle('theme-night');
    document.body.classList.toggle('theme-day', !isNight);
    
    const icon = btnTheme.querySelector('.icon');
    const text = btnTheme.querySelector('.btn-text');
    if (isNight) {
      icon.textContent = '🌙';
      text.textContent = 'NIGHT';
    } else {
      icon.textContent = '☀️';
      text.textContent = 'DAY';
    }
    houseRenderer?.update();
  });

  // Architectural Blueprint Wireframe Mode Toggle
  btnBlueprint.addEventListener('click', () => {
    const isBp = document.body.classList.toggle('mode-blueprint');
    btnBlueprint.classList.toggle('active-toggle', isBp);
    houseRenderer?.update();
  });

  // Reset Camera View
  btnReset.addEventListener('click', () => {
    setView('iso');
  });

  // Keyboard Shortcuts (1-6 for views, Space for turntable, N for Night mode, B for Blueprint)
  window.addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, select')) return;
    if (e.key === ' ' && e.target.closest?.('button')) return;

    switch (e.key) {
      case '1': setView('front'); break;
      case '2': setView('back'); break;
      case '3': setView('left'); break;
      case '4': setView('right'); break;
      case '5': setView('top'); break;
      case '6':
      case '0': setView('iso'); break;
      case ' ':
        e.preventDefault();
        toggleAutoRotate();
        break;
      case 'n':
      case 'N':
        btnTheme.click();
        break;
      case 'b':
      case 'B':
        btnBlueprint.click();
        break;
      case 'r':
      case 'R':
        setView('iso');
        break;
    }
  });

  houseSelect.addEventListener('change', selectHouse);
  const resizeViewer = () => {
    alderFit = Math.min(1, viewport.clientWidth / 620, viewport.clientHeight / 520);
    applyCameraTransform();
  };
  new ResizeObserver(resizeViewer).observe(viewport);
  alderFit = Math.min(1, viewport.clientWidth / 620, viewport.clientHeight / 520);
  selectHouse();
});
