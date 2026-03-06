# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

VirtualHiFi is a visual drag-and-drop tool for designing hi-fi audio system wiring diagrams. Users drag audio components (turntables, amps, DACs, speakers, etc.) onto a canvas and connect them with cables. Built with React, TypeScript, and the @xyflow/react (React Flow) library.

## Commands

- `npm run dev` — Start Vite dev server with HMR
- `npm run build` — Type-check with `tsc -b` then build with Vite
- `npm run lint` — ESLint across the project
- `npm run preview` — Preview the production build

## Architecture

**State management:** Single Zustand store (`src/store/use-flow-store.ts`) holds all nodes and edges. No context providers — components access state via `useFlowStore` selectors.

**Data flow:**
- Component templates in `src/data/component-templates.ts` define each HiFi component type and its available ports (inputs/outputs with connector types)
- `addNode` creates a React Flow node from a template; drag-and-drop from the sidebar triggers this
- `onConnect` creates cable edges after validation; connection rules are in `src/utils/connection-rules.ts`

**Connection validation rules** (`src/utils/connection-rules.ts`):
- No self-connections
- Source port must be output, target must be input
- Connector types must match (e.g., RCA to RCA only)
- One cable per port (no fan-out)

**Persistence:** Auto-saves to localStorage with a versioned envelope (`SCHEMA_VERSION` in `src/constants/`). Also supports JSON import/export via `src/store/persistence.ts`.

**Custom React Flow elements:**
- Node type `'hifi'` → `src/components/nodes/HiFiNode.tsx` (memoized)
- Edge type `'cable'` → `src/components/edges/CableEdge.tsx`
- Port handles use ID format `nodeId:portKey`

**Connector metadata** (`src/data/connectors.ts`): Maps each `ConnectorType` to display color and signal type (analog/digital). Used for visual differentiation of cables and ports.

## Tech Stack

- React 19, TypeScript ~5.9, Vite 7
- @xyflow/react for the node-graph canvas
- Zustand for state management
- Tailwind CSS v4 (via `@tailwindcss/vite` plugin)
- nanoid for ID generation
