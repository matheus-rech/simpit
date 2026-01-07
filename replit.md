# NeuroSim - Neurosurgery Training Simulator

## Overview

NeuroSim is a serious game designed for neurosurgery residents to practice transsphenoidal pituitary adenoma resection. The application simulates the endonasal endoscopic approach, including navigation to the sphenoid sinus, identification of anatomical landmarks, and management of surgical complications.

## Current State

The application is fully functional with:
- Complete game state management (7 states: menu, calibrating, level_briefing, playing, paused, level_complete, game_over)
- MediaPipe hand tracking integration for gesture-based control
- 5 progressive training levels
- Real-time endoscope visualization
- Patient vitals monitoring
- AI attending surgeon coaching system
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
│   │   └── CollisionDetector.ts
│   ├── services/         # Audio and AI services
│   │   ├── audioService.ts
│   │   └── aiAttendingService.ts
│   ├── game/
│   │   ├── components/   # UI components
│   │   │   ├── VitalsMonitor.tsx
│   │   │   ├── ScopeControls.tsx
│   │   │   ├── AttendingSurgeon.tsx
│   │   │   ├── ObjectivePanel.tsx
│   │   │   ├── HandTracker.tsx
│   │   │   └── KeyboardControls.tsx
│   │   └── screens/      # Game screens
│   │       ├── Menu.tsx
│   │       ├── LevelSelector.tsx
│   │       ├── CalibrationWizard.tsx
│   │       ├── LevelBriefing.tsx
│   │       ├── EndoscopeView.tsx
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
└── index.ts              # Express server
```

## How to Play

### Controls

**With Hand Tracking (Webcam):**
- Move hand to control endoscope position
- Pinch gesture to advance/retract scope
- Point gesture for navigation

**With Keyboard (Demo Mode):**
- W/A/S/D or Arrow keys: Move endoscope
- Q/E: Advance/retract scope
- 1/2/3/4: Change scope angle (0°/30°/45°/70°)
- ESC: Pause game

### Levels

1. **Nasal Navigation** - Navigate through the nasal cavity
2. **Sphenoidotomy** - Identify and open the sphenoid ostium
3. **Tumor Resection** - Access and resect pituitary adenoma
4. **Crisis Management** - Handle surgical complications
5. **ICG Verification** - Verify complete tumor removal

### Objectives

Each level has specific objectives such as:
- Reaching the sphenoid sinus (depth > 9cm)
- Identifying the sphenoid ostium (30° scope at 5-8cm)
- Avoiding mucosal trauma
- Completing within time limits

## Technical Stack

- **Frontend:** React 18 + TypeScript
- **Styling:** Tailwind CSS with custom glassmorphism effects
- **Hand Tracking:** MediaPipe Hands
- **State Management:** Zustand
- **Build Tool:** Vite
- **Server:** Express.js

## Recent Changes

- Initial implementation of full game with all 5 levels
- MediaPipe hand tracking integration
- Canvas-based endoscope visualization
- AI coaching system with contextual feedback
- Collision detection for anatomical structures
- Vitals monitoring with real-time updates
- Scoring system with letter grades

## User Preferences

- Dark navy theme (#0a0e27)
- Glassmorphism UI effects
- Medical-grade color coding for vitals
- Responsive layout for various screen sizes

## Future Enhancements

- Real AI coaching using OpenAI/Anthropic APIs
- 3D anatomical rendering with Three.js
- Haptic feedback simulation
- Multiplayer/mentor mode
- Performance analytics dashboard
