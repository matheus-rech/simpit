# NeuroSim - Neurosurgery Training Simulator

## Overview

NeuroSim is a serious game designed to provide neurosurgery residents with a realistic simulation environment for practicing transsphenoidal pituitary adenoma resection. It focuses on the endonasal endoscopic approach, including navigation, anatomical landmark identification, and complication management. The project aims to offer a high-fidelity training tool featuring advanced 3D visualization, AI-powered surgical coaching, and comprehensive performance metrics. The application is fully functional, supporting gesture-based controls and offering five progressive training levels.

## User Preferences

- Dark navy theme (#0a0e27)
- Glassmorphism UI effects
- Medical-grade color coding for vitals
- Responsive layout for various screen sizes
- Unity-style 3D graphics

## System Architecture

NeuroSim utilizes a React frontend with TypeScript, leveraging `@react-three/fiber` and Three.js for 3D rendering of anatomically accurate structures and realistic post-processing effects (vignette, bloom, chromatic aberration, noise, depth-based fog, blood particle system). State management is handled by Zustand. Hand tracking for gesture-based control is integrated via MediaPipe Hands, mapping specific gestures to surgical instruments (Endoscope, Micro-Doppler, Suction, Bipolar Cautery, Micro-Scissors, Dissector). A calibration system allows users to map physical hand movements to virtual endoscope control through guided (Wizard Mode) or instant (Hotkey Mode) methods.

The application features an AI coaching system, "Dr. Sarah Chen," powered by OpenAI GPT-5, providing real-time contextual feedback, anatomical warnings, and clinical learning points. Educational overlays display anatomical zones, danger levels, structure labels, and clinical pearls. A neuronavigation panel provides live 3D distances to critical structures like the ICA and CN VI.

**Calibration System:**
-   **Three-Point Spatial Calibration:** Maps physical hand movements to virtual endoscope control using Near (~20cm), Far (~60cm), and Center positions.
-   **Wizard Mode:** Guided 30-sample collection per position (~3 seconds each) with step-by-step progression.
-   **Hotkey Mode:** Instant capture using N (near), F (far), C (center) keys for experienced users.
-   **Per-Step Completion:** Each calibration point (nearSet/farSet/centerSet) tracks independently, allowing flexible calibration workflows.

A comprehensive MWCS Metrics System tracks fellowship-level performance telemetry, including `TimeNearICA`, `WallStressIntegral`, `BleedingControlLatency`, and `DopplerUsage`, providing detailed scoring and grading (Fellowship Level, Competent, Needs Review) at the end of each level.

The backend is an Express.js server, handling API routes for AI coaching and potentially other services.

**Key Features:**

-   **3D Anatomical Visualization:** Detailed 3D models of nasal cavity, sphenoid region, sellar region, and cavernous sinus with realistic tissue rendering and visual effects. Includes precise representations of danger zones (carotid arteries, optic nerves) and cranial nerves.
-   **AI Surgical Coaching:** Real-time guidance and feedback from an AI attending surgeon.
-   **Gesture-Based Instrument Selection:** Intuitive control of surgical tools via hand gestures (e.g., Point for Micro-Doppler, Fist for Bipolar Cautery).
-   **Advanced Calibration:** Three-point spatial calibration (Near, Far, Center) for precise hand-to-endoscope mapping.
-   **Educational Overlays:** Contextual information, clinical pearls, danger indicators, and anatomical labels.
-   **MWCS Metrics System:** Detailed performance tracking and grading for surgical skill evaluation.
-   **Progressive Training Levels:** Five levels covering nasal navigation, sphenoidotomy, medial wall resection, ICA injury management, and ICG verification.

## External Dependencies

-   **Hand Tracking:** MediaPipe Hands
-   **AI Coaching:** OpenAI GPT-5
-   **AI Image Generation:** Gemini AI (for anatomical diagrams)
-   **3D Rendering:** Three.js
-   **Frontend Framework:** React
-   **Styling:** Tailwind CSS
-   **State Management:** Zustand
-   **Backend Server:** Express.js