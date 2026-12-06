# Website source

- `App.jsx` coordinates authentication, navigation, API requests, and shared application state.
- `pages/` contains one screen or rental workflow component per file.
- `components/` contains reusable interface pieces, one component per file. `Button.jsx` is the shared button used across screens; `WorkspaceSidebar.jsx` and `WorkspaceHeader.jsx` hold the app-wide navigation and top controls. `Panel.jsx`, `StatusBadge.jsx`, `MetricCard.jsx`, `QuickCard.jsx`, and `EmptyState.jsx` cover other repeated UI patterns.
- `hooks/` contains reusable React hooks.
- `lib/` contains formatting and other shared utility functions.
- `styles/` contains the global design system and styles grouped by page or feature; `styles/index.css` loads them.
- `i18n.js` translates English labels to Egyptian Arabic and handles right-to-left layout.
- `main.jsx` mounts the React application and loads the style entry point.
