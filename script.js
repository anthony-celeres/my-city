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

  // View Presets Configuration for the House
  const VIEW_PRESETS = {
    iso: {
      name: '3D ISOMETRIC',
      rx: -24,
      ry: 42,
      scale: 1.15,
      title: 'PERSPECTIVE ISOMETRIC',
      desc: '3-axis axonometric perspective of the two-storey craftsman home, showcasing the luxury inground swimming pool with sun loungers on the west lawn, gabled roofline, horizontal belly-band floor divider, rooftop chimney, slab-on-grade garage with sports coupe, and covered glass terrace.',
      elevation: '2-Storey Residence',
      feature: 'Two-Storey Craftsman & Pool',
      heading: 'Pitch: -24° / Yaw: 42°'
    },
    front: {
      name: 'FRONT ELEVATION',
      rx: 0,
      ry: 0,
      scale: 1.25,
      title: 'FRONT ELEVATION (SOUTH)',
      desc: 'South facade showcasing two distinct storeys separated by a white belly-band molding: covered porch with wood door and living room window on Storey 1; aligned bedroom windows on Storey 2; and un-elevated garage on the right.',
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
      desc: 'West facade presenting the luxury inground swimming pool with crystal-clear water and sun lounger terrace, two-storey windows centered under the gable apex, horizontal belly-band divider, attic round window, and rooftop chimney stack.',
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
      desc: 'East facade presenting the un-elevated slab-on-grade attached garage with flush driveway entrance, luxury sports coupe parked inside, coach lantern, and exposed 2nd-floor stairwell window above the garage roofline.',
      elevation: 'East Facade',
      feature: 'Attached Garage & 2nd-Floor Wall',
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

  /**
   * Applies current camera transforms to the 3D rig
   */
  function applyCameraTransform() {
    let displayRy = Math.round(ry % 360);
    if (displayRy < 0) displayRy += 360;

    cameraRig.style.transform = `scale3d(${scale}, ${scale}, ${scale}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
    angleReadout.textContent = `RX: ${Math.round(rx)}° RY: ${displayRy}°`;
  }

  /**
   * Switches to an architectural view preset
   */
  function setView(viewKey) {
    const preset = VIEW_PRESETS[viewKey];
    if (!preset) return;

    if (autoRotateActive) toggleAutoRotate(false);

    rx = preset.rx;
    ry = preset.ry;
    rz = 0;
    scale = preset.scale;

    cameraRig.classList.remove('is-dragging');
    applyCameraTransform();

    viewButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewKey);
    });

    activeViewText.textContent = preset.name;
    intelTitle.textContent = preset.title;
    intelDesc.textContent = preset.desc;
    specElevation.textContent = preset.elevation;
    specFeature.textContent = preset.feature;
    specHeading.textContent = preset.heading;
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

    cameraRig.classList.add('is-dragging');
    if (autoRotateActive) toggleAutoRotate(false);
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

    applyCameraTransform();

    activeViewText.textContent = 'FREE ORBIT 3D';
    viewButtons.forEach(btn => btn.classList.remove('active'));
    intelTitle.textContent = 'INTERACTIVE FREE ORBIT';
    intelDesc.textContent = 'Freely inspecting the home in 3D. Click any preset view button below to return to standard architectural elevations.';
    specHeading.textContent = `Pitch: ${Math.round(rx)}° / Yaw: ${Math.round(ry)}°`;
    specFeature.textContent = 'Free Camera Inspection';
  });

  window.addEventListener('pointerup', () => {
    if (isDragging) {
      isDragging = false;
      cameraRig.classList.remove('is-dragging');
    }
  });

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
  });

  // Architectural Blueprint Wireframe Mode Toggle
  btnBlueprint.addEventListener('click', () => {
    const isBp = document.body.classList.toggle('mode-blueprint');
    btnBlueprint.classList.toggle('active-toggle', isBp);
  });

  // Reset Camera View
  btnReset.addEventListener('click', () => {
    setView('iso');
  });

  // Keyboard Shortcuts (1-6 for views, Space for turntable, N for Night mode, B for Blueprint)
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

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

  // Initial render
  applyCameraTransform();
});
