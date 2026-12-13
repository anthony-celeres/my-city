# Maplewood Cottage // 3D Residential Home (HTML & CSS)

An interactive, multi-angle 3D architectural visualization of a modern craftsman home, engineered purely with **HTML5 and CSS 3D transforms** (`preserve-3d`, `perspective`, parametric cuboids, and watertight gabled roofs).

---

Maplewood uses 22 model pixels per meter. The main house is 9.1 × 6.8 m, the storeys are 2.95 m each, and the open carport houses a 4.5 m coupe beneath a 4.9 × 6.1 m upper terrace.

## 3D rendering

The viewer uses a single bundled Three.js renderer for Maplewood’s glass canopies, terrace railings, and coupe, and for Alder Row’s foliage. Their original HTML/CSS details still use the shared camera, with CSS fallbacks for the WebGL elements. The app runs from `index.html` without a build step or CDN. To change which Three.js classes the bundle exposes, edit [vendor/three-entry.js](vendor/three-entry.js), then run `npm ci` and `npm run build:three`.

Build new houses as Three.js scenes with Y up and 22 model units per meter. To display one with the existing orbit and presets, register its scene with the shared viewer using `houseRenderer.register(id, { scene })` and select that ID when switching houses. Optional `setMode(mode)` and `fallback()` hooks support the lighting controls and WebGL context loss. A fully Three.js house can use regular meshes throughout, with no CSS depth proxies. See [house-renderer.js](house-renderer.js) for the shared camera and [maple-canopies.js](maple-canopies.js) for a model builder.

## 🪟 Unified Architectural Fenestration (Based on Reference Design)

Every window and doorway across all elevations adheres to a single, consistent design standard:

- **Warm Ivory Outer Casing**: Projecting trim frames each window.
- **Projecting Window Sill**: Projecting bottom architectural sill with soft underside depth shadow.
- **Dark Cross Mullion Grid**: Espresso/bronze sash dividing the glass into four equal panes (`2x2` cross grid).
- **Reflective Glass**: Neutral slate/sky tinted glass with specular diagonal gradient in Day mode; soft amber illumination in Night mode.
- **Front Entry Door**: The wood front door has the following details:
  - Warm teak wood outer casing frame (`#92400e` / `#b45309`)
  - Smooth, solid warm honey-teak wood slab panel without horizontal cut lines or slat grooves
  - Deep espresso / black accent stile on the right
  - Slender vertical glass vision lite with silver metallic bezel (illuminates in Night mode)
  - Brushed silver round knob and deadbolt keyhole cylinder
- **Modern Architectural Sliding Glass Patio Door**: Relocated to the rear elevation opening directly onto the spacious wooden deck:
  - Warm ivory outer casing matching the windows
  - Recessed top header guide track and low-profile aluminum threshold sill
  - Dark architectural charcoal/espresso sash frames (`#1e293b`)
  - Two uninterrupted glass panels with soft reflections and a low-profile track seated on the terrace deck
  - Brushed satin chrome architectural D-pull handles mounted on dark escutcheons
  - Warm golden illumination in Night mode; luminous cyan in CAD Blueprint mode
- **Enclosed Solid Foundation & Subfloor**: Flush concrete crawlspace foundation (`200px` × `150px`) aligned directly beneath the main house walls with a solid concrete cap slab (`#64748b`) and house interior subfloor (`#475569`), completely enclosing the elevated crawlspace with zero hollow gaps or see-through ground exposure.
- **Realistic Hardwood Timber Decking**: Front porch and rear terrace feature rich, natural teak/ipe hardwood floorboards (`#8f5024`) with alternating milled lumber board tones, dark 1px expansion reveal grooves, top-edge chamfers, and rich stained rim joist fascias.
- **Extended Terrace & Patio Dining Furniture Set**:
  - Expanded terrace depth by over 55% (`164px × 85px`) to accommodate a complete outdoor living dining area.
  - Modern slatted architectural dining table (`38px × 26px`) with center succulent planter.
  - Four contemporary armchairs with soft off-white cushions positioned around the dining table.
  - Unobstructed walkway leading from the sliding glass patio doors onto the terrace.
- **Covered Glass Terrace Roof & Veranda**: Grand laminated architectural glass canopy (`170px` × `88px`) extending over the enlarged terrace, supported by three white structural posts and a front header beam:
  - Transparent laminated glass panels with realistic specular diagonal reflection sheen
  - Five slim rafters supporting four wide, sloped glass panes
  - Full airy headroom (`66.5px`) over the deck, perfectly clearing the sliding patio door below while anchoring beneath the belly-band trim
  - Soft blue-gray glazing in Night mode and cyan framing in Blueprint mode
- **Minimalist Modern Lawn**: Removed brown soil flower beds and bushes to maintain an open, pristine green grass perimeter.
- **Grand Architectural Inground Swimming Pool (Excavated 3D Basin Structure - Terrace Aligned)**:
  - **Terrace Alignment & Backyard Flow**: Shifted the pool northward and positioned the graduated entry stairs (submerged Baja shelf and steps) along with the paved travertine sun lounge deck at the North end ($Z = -120\text{px}$ to $-156\text{px}$), directly alongside and aligned with the extended covered dining terrace ($Z = -74\text{px}$ to $-159\text{px}$). The rear edge of the sun deck aligns with the terrace rear railing to within 3px, forming an expansive, cohesive outdoor living and poolside entertainment quarter.
  - **Excavated Lawn Cutout**: Dedicated physical opening (`80px × 148px`) framed into the West lawn lot, allowing the pool structure to extend below the lawn with 4 seamless lawn patches (`lawn-north`, `lawn-south`, `lawn-west`, `lawn-east`).
  - **3D Travertine Coping Perimeter Rim**: 4 distinct raised coping stone curb cuboids (`4px` height, `6px` rim width) in pale travertine (`#f8fafc`) resting firmly on the lawn and framing the cavity with zero visual seams.
  - **Plaster Basin Walls**: Smooth blue-gray walls with a muted waterline band.
  - **3D Sunken Pool Floor Slab**: Positioned 1.4 m below the waterline (`Y = 133px`, `80px × 148px`), finished in smooth plaster with two drain grates at the south end.
  - **3D Solid Submerged Baja Tanning Shelf & Steps**: Actual stepped 3D cuboids (a 1.1 m-wide corner shelf followed by five submerged steps) submerged beneath the water at graduated elevations with real vertical risers and contrasting tread edges leading into the pool from the sun deck beside a stainless grab rail.
  - **3D Stainless Steel Deep-End Ladder**: Dual vertical chrome rails extending into the deep end at the South wall, four horizontal chrome ladder rungs, and top arch grab handles looping over onto the South coping.
  - **Recessed Water Surface**: A translucent teal surface sits below the coping and leaves the submerged stairs visible.
  - **Grand Paved Travertine Sun Deck Pad & Loungers**: Extended North-facing sun lounge terrace pad (`92px × 36px`, spanning the full width of the pool) seamlessly abutting the pool coping and aligned with the rear terrace, with dual large cushioned resort loungers, inclined headrests, and a drinks table with chilled glass tumblers.

---

## 🏡 Distinct Residential Elevations (Two-Storey Architecture)

| View Button | Camera Angle (RX / RY) | Architectural Features |
| :--- | :--- | :--- |
| **3D ISO** | `-24° / 42°` | **Perspective Overview**: Full 3-axis view showcasing the two-storey craftsman home with horizontal belly-band floor divider, gabled roofline, rooftop chimney, open carport with a sports coupe and an upper terrace, extended covered terrace with dining furniture, and luxury west lawn swimming pool with sun loungers. |
| **FRONT** | `0° / 0° (South)` | **Two-Storey Facade**: Covered front porch with elevated craftsman roof canopy, white pillars, and craftsman wood door on Storey 1; aligned bedroom windows on Storey 2; horizontal white belly band dividing the floors; and open carport and upper terrace on the right. |
| **LEFT** | `0° / 90° (West)` | **Living Room Gable & Swimming Pool**: Direct view of the luxury inground swimming pool with azure water, submerged steps, and sun loungers on the west lawn; two-storey windows centered symmetrically under the gable apex; horizontal belly-band divider; attic round window; and rooftop chimney stack. |
| **RIGHT** | `0° / -90° (East)` | **Open Carport & Upper Terrace**: Two outer columns support the attached upper terrace, which has guardrails, a three-bay glass canopy, and a second-floor door. The open carport below connects directly to the driveway. |
| **BACK** | `0° / 180° (North)` | **Backyard Terrace & Glass Roof Veranda**: Two-storey fenestration with belly-band divider: extended hardwood terrace with modern patio dining table and chairs, covered glass canopy roof supported by white pillars, large architectural sliding glass patio door, and 2nd-floor bedroom windows. |
| **TOP** | `-90° / 0° (Nadir)` | **Roof Plan & Site Layout**: Direct aerial view of the textured shingle slopes, central ridge cap, rooftop chimney stack on west slope, glass skylight on east slope, inground swimming pool and sun deck on west lawn, extended covered terrace on north deck, stone path, and driveway. |

---

## 🎮 Interactive Controls

- **Mouse / Touch Drag**: Click and drag across the viewport to orbit around the house in 360°.
- **Mouse Wheel / Pinch**: Scroll to zoom in or out smoothly (0.5x to 2.5x scale).
- **Turntable Orbit (`🔄 ORBIT` / `Space`)**: Smooth 360° auto-rotation.
- **Day / Cozy Night Mode (`☀️ / 🌙` / `N`)**: Switch between sunny afternoon daylight and a cozy evening atmosphere with soft amber windows and muted coach lanterns.
- **Blueprint Mode (`📐` / `B`)**: Toggle architectural CAD blueprint mode showing luminous cyan wireframe outlines.
- **Keyboard Shortcuts**:
  - `1`: Front Elevation
  - `2`: Back Elevation
  - `3`: Left Elevation
  - `4`: Right Elevation
  - `5`: Top Roof Plan
  - `6` or `0`: 3D Isometric View
  - `Space`: Toggle Turntable Rotation
  - `N`: Toggle Day/Night Lighting
  - `B`: Toggle CAD Blueprint Mode
  - `R`: Reset Camera

---

## 🚀 How to Run

Open [`index.html`](file:///d:/1DevProjects/map/index.html) in any modern web browser:
```powershell
Start-Process "d:\1DevProjects\map\index.html"
```
