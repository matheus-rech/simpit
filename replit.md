# NeuroSim - Neurosurgery Training Simulator

## Overview

NeuroSim is a serious game designed for neurosurgery residents to practice transsphenoidal pituitary adenoma resection. The application simulates the endonasal endoscopic approach, including navigation to the sphenoid sinus, identification of anatomical landmarks, and management of surgical complications.

## Current State

The application is fully functional with:
- Complete game state management (7 states: menu, calibrating, level_briefing, playing, paused, level_complete, game_over)
- MediaPipe hand tracking integration for gesture-based control
- 5 progressive training levels
- **3D Unity-style endoscope visualization with anatomically accurate structures**
- **Real AI surgical coaching powered by OpenAI GPT-5**
- **Educational overlays with clinical pearls and learning points**
- Patient vitals monitoring
- Collision detection with anatomical structures
- Scoring and grading system

## Project Architecture

```
client/
├── src/
│   ├── engine/           # Game physics and tracking
│   │   ├── Vector3D.ts
│   │   ├── EndoscopePhysics.ts
│   │   ├── HandMapper.ts
│   │   ├── GestureRecognizer.ts  # Gesture-to-instrument mapping
│   │   ├── CollisionDetector.ts
│   │   └── metrics/
│   │       └── MWCSMetrics.ts  # Fellowship-level performance telemetry
│   ├── services/         # Audio and AI services
│   │   ├── audioService.ts
│   │   └── aiAttendingService.ts  # Real OpenAI API calls
│   ├── game/
│   │   ├── components/   # UI components
│   │   │   ├── VitalsMonitor.tsx
│   │   │   ├── ScopeControls.tsx
│   │   │   ├── AttendingSurgeon.tsx
│   │   │   ├── ObjectivePanel.tsx
│   │   │   ├── HandTracker.tsx
│   │   │   ├── InstrumentIndicator.tsx  # Gesture-based tool selection UI
│   │   │   └── KeyboardControls.tsx
│   │   └── screens/      # Game screens
│   │       ├── Menu.tsx
│   │       ├── LevelSelector.tsx
│   │       ├── CalibrationWizard.tsx
│   │       ├── LevelBriefing.tsx
│   │       ├── EndoscopeView3D.tsx  # 3D Three.js visualization
│   │       ├── GameScreen.tsx
│   │       ├── PauseOverlay.tsx
│   │       ├── LevelComplete.tsx
│   │       └── GameOver.tsx
│   ├── lib/stores/
│   │   └── useNeuroSim.ts  # Main game state store
│   ├── App.tsx
│   ├── index.css
│   └── neuro-styles.css
├── public/
│   └── sounds/           # Audio files
server/
├── index.ts              # Express server
└── routes.ts             # API routes including AI coaching
```

## 3D Anatomical Visualization

The EndoscopeView3D component renders anatomically accurate structures with realistic post-processing effects:

**Visual Effects:**
- Vignette (dark edges simulating endoscope optics)
- Bloom (glowing highlights on wet surfaces)
- Chromatic aberration (lens distortion effects)
- Noise (camera sensor grain)
- Depth-based fog (atmospheric scattering in cavity)
- Blood particle system (spawns on moderate/severe collisions)

**Nasal Cavity (0-4cm):**
- Inferior turbinates (pink capsule geometries with meshPhysicalMaterial)
- Middle turbinates (positioned superiorly)
- Superior turbinates (smaller, higher position)
- Nasal septum (semi-transparent central wall)
- Flesh-colored mucosal tunnel with clearcoat/sheen for wet tissue

**Sphenoid Region (4-8cm):**
- Sphenoethmoidal recess (transition zone with blue glow landmark)
- Choana (posterior nasal opening with ring geometry)
- Posterior nasal arteries (danger zone vessels with pulsing animation)
- Sphenoid ostium (torus ring with point light landmark)
- Sphenoid sinus (hollow sphere)

**Sellar Region (8-12cm):**
- Carotid arteries (DANGER ZONE - red pulsing cylinders)
- Optic nerves (DANGER ZONE - yellow tubes)
- Pituitary fossa (tumor location)
- Sella turcica (bone structure)

**Cavernous Sinus Region:**
- CN III (Oculomotor) - Superior CS wall
- CN IV (Trochlear) - Lateral CS wall below CN III
- CN V1 (Ophthalmic) - Lateral wall of cavernous sinus
- CN V2 (Maxillary) - Lateral wall below V1
- CN VI (Abducens) - MOST VULNERABLE, runs medially near ICA
- Cavernous Sinus Hexahedron - "No Man's Land" wireframe visualization
- Medial cavernous sinus wall
- Dual-layer sellar dura (periosteal and meningeal)
- Knosp tangent lines (medial/lateral ICA planes)
- Tumor extensions into CS with Knosp grade visualization

## AI Coaching System

Real-time surgical guidance from "Dr. Sarah Chen" powered by OpenAI GPT-5:
- Contextual feedback based on depth, collisions, vitals, objectives
- Anatomical warnings when approaching danger zones
- Praise for good technique
- Clinical learning points during gameplay

API Endpoint: POST /api/coaching

## Educational Features

- **Anatomical Zone Overlay:** Shows current region, structures, and clinical pearls
- **Danger Level Indicators:** Safe (green), Caution (yellow), Danger (red)
- **Structure Labels:** Real anatomical terminology
- **Clinical Pearls:** Practical surgical tips at each depth
- **Knosp Grading:** Real-time tumor grade assessment with GTR rates (Grade 0: 90%+, Grade 3A: 53.8%, Grade 4: 8.7%)
- **Neuronavigation Panel:** Live 3D distance to ICA and CN VI with color-coded warnings
- **Micro-Doppler Simulation:** Audio/visual feedback when approaching ICA

## Gesture-Based Instrument Selection

The simulator supports surgical tool selection via hand gestures (MediaPipe) or keyboard shortcuts. This mimics the Unity desktop version's "surgical sign language" system.

**Gesture-to-Instrument Mapping:**
| Gesture | Instrument | Description |
|---------|------------|-------------|
| Neutral (no gesture) | **Endoscope** | Camera navigation (default) |
| Point ☝️ (index extended) | **Micro-Doppler** | Vascular detection probe |
| Open Palm 🖐️ (all fingers spread) | **Suction** | Fluid aspiration |
| Fist ✊ (all fingers curled) | **Bipolar Cautery** | Hemostasis and coagulation |
| Two-Finger Pinch ✌️ (index + middle close) | **Micro-Scissors** | Tissue cutting |
| Pinch 🤏 (thumb + index close) | **Dissector** | Blunt tissue separation |

**Force Control:** For Scissors and Dissector, the pinch strength (how close fingers are) determines the applied force, displayed as a force bar in the UI.

**Architecture:**
- `GestureRecognizer` class: `client/src/engine/GestureRecognizer.ts`
- Integrated with HandTracker to recognize gestures per frame
- `InstrumentIndicator` component displays current tool with force feedback
- Doppler selection automatically triggers metric tracking for safety compliance

## How to Play

### Controls

**With Hand Tracking (Webcam):**
- Move hand to control endoscope position
- Use gestures to select surgical instruments (see table above)
- Pinch strength controls force for scissors/dissector

**With Keyboard (Demo Mode):**
- W/A/S/D or Arrow keys: Move endoscope
- Q/E: Advance/retract scope
- 1/2/3/4: Change scope angle (0°/30°/45°/70°)
- F1-F6: Switch instruments (Endoscope/Doppler/Suction/Bipolar/Scissors/Dissector)
- ESC: Pause game

### Levels

1. **Nasal Navigation** - Navigate through the nasal cavity
2. **Sphenoidotomy** - Identify and open the sphenoid ostium
3. **Medial Wall Resection** - Resect tumor invading cavernous sinus medial wall (Knosp ≤3A)
4. **ICA Injury Management** - Handle carotid artery injury with packing/clip application
5. **ICG Verification** - Verify complete tumor removal

### Objectives

Each level has specific objectives such as:
- Reaching the sphenoid sinus (depth > 9cm)
- Identifying the sphenoid ostium (30° scope at 5-8cm)
- Avoiding mucosal trauma
- Completing within time limits

## Technical Stack

- **Frontend:** React 18 + TypeScript
- **3D Rendering:** @react-three/fiber + Three.js
- **Styling:** Tailwind CSS with custom glassmorphism effects
- **Hand Tracking:** MediaPipe Hands
- **AI Coaching:** OpenAI GPT-5
- **State Management:** Zustand
- **Build Tool:** Vite
- **Server:** Express.js

## MWCS Metrics System (Surgeon Telemetry)

Advanced performance telemetry for fellowship-level surgical evaluation:

**Tracked Metrics:**
- **TimeNearICA:** Cumulative time with instrument within 1cm of carotid artery
- **WallStressIntegral:** Cumulative tissue stress during manipulation
- **BleedingControlLatency:** Response time between bleeding start and hemostasis
- **DopplerUsage:** Whether surgeon used micro-Doppler before ICA approach
- **3D Risk Heatmap:** Position-based danger intensity data for visualization

**Scoring Formula:**
- Base efficiency: 100 points
- -5 points per general collision
- -50 points per fatal collision
- +20 bonus for completion under 120 seconds
- +20 bonus for mucosal preservation (0 collisions)

**Fellowship Grading Tiers:**
- 90%+ = Fellowship Level (Outstanding)
- 70-89% = Competent
- <70% = Needs Review

**Architecture:**
- `MWCSMetrics` class: `client/src/engine/metrics/MWCSMetrics.ts`
- Integrated with `useNeuroSim.ts` store lifecycle
- Metrics reset on level start, snapshot captured at level completion
- LevelComplete screen displays detailed telemetry breakdown

## Recent Changes

- **Implemented gesture-based instrument selection** matching Unity version's "surgical sign language" system
- Added GestureRecognizer service detecting Point, Open Palm, Fist, Two-Finger Pinch, and Simple Pinch gestures
- Created InstrumentIndicator UI showing current tool, gesture status, and force bar for pinch-based instruments
- Added keyboard shortcuts (F1-F6) for instrument switching in demo mode
- **Implemented MWCSMetrics tracking service** with TimeNearICA, WallStressIntegral, BleedingControlLatency, and DopplerUsage metrics
- **Added Fellowship grading system** (90%+ Outstanding, 70-89% Competent, <70% Needs Review)
- **Enhanced LevelComplete screen** with detailed scoring breakdown and collapsible telemetry panel
- Added Clinical Reference Library accessible from main menu with 4 educational diagrams
- Added CN V1 (Ophthalmic) and CN V2 (Maxillary) to complete trigeminal nerve representation
- Created Cavernous Sinus Hexahedron visualization matching "No Man's Land" reference diagram
- Enhanced tumor mass with CS extensions showing Knosp grade invasion patterns
- Level 3+ now highlights medial wall tumor invasion zone for resection practice
- Added cranial nerve collision detection (CN III, CN IV, CN VI) with anatomically accurate positions
- Implemented Knosp grading visualization (Grades 0-4) with real GTR statistics
- Added neuronavigation panel showing real-time 3D distances to ICA and CN VI
- Created cavernous sinus structures with medial wall visualization
- Enhanced educational overlays with clinical data (72.2% recurrence, 94.69% remission rates)
- Added sellar floor dura (dual layers: periosteal and meningeal)
- Implemented micro-Doppler indicator activating near ICA
- Updated Level 3 to "Medial Wall Resection" and Level 4 to "ICA Injury Management"
- Replaced 2D canvas with 3D Three.js anatomical visualization
- Implemented real OpenAI-powered surgical coaching (Dr. Sarah Chen)
- Added educational overlays with clinical pearls per anatomical zone
- Created anatomically accurate nasal/sphenoid/sellar structures
- Added danger zone visualization (carotid arteries, optic nerves)
- Implemented pulsing animations for blood vessels
- Added collision highlighting with structure-specific feedback

## User Preferences

- Dark navy theme (#0a0e27)
- Glassmorphism UI effects
- Medical-grade color coding for vitals
- Responsive layout for various screen sizes
- Unity-style 3D graphics

## API Endpoints

- `POST /api/coaching` - Get AI surgical coaching based on gameplay state
- `GET /api/anatomy/:structureId` - Get educational content for anatomical structures
- `POST /api/generate-diagram` - Generate anatomical diagrams with Gemini AI (types: cavernous_sinus, knosp_grading, cranial_nerves, pituitary_anatomy, custom)
- `POST /api/generate-image` - Generate custom images with Gemini AI

## Gemini Image Generation

The app includes Gemini 3 Pro Image integration for generating anatomically accurate reference diagrams:

**Diagram Types:**
- **Cavernous Sinus**: Endoscopic view showing ICA, CN III/IV/VI positions
- **Knosp Grading**: Classification grades 0-4 with GTR statistics  
- **Cranial Nerves**: CN III, IV, VI positions in cavernous sinus
- **Pituitary Anatomy**: Sagittal cross-section for transsphenoidal approach

**Usage:** POST to `/api/generate-diagram` with `{ type: "cavernous_sinus" }`
