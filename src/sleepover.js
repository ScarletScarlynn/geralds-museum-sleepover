export const DEFAULT_GRID_COLS = 20;
export const DEFAULT_GRID_ROWS = 12;

export function clampToGrid(col, row, cols = DEFAULT_GRID_COLS, rows = DEFAULT_GRID_ROWS) {
  return {
    col: Math.max(0, Math.min(cols - 1, col)),
    row: Math.max(0, Math.min(rows - 1, row))
  };
}

export function createInitialScene() {
  return {
    gridCols: DEFAULT_GRID_COLS,
    gridRows: DEFAULT_GRID_ROWS,
    gerald: { col: 5, row: 5 },
    cursor: { col: 5, row: 5 },
    props: [
      { type: 'snack', col: 3, row: 3 },
      { type: 'snack', col: 15, row: 3 },
      { type: 'blanket', col: 9, row: 4 },
      { type: 'blanket', col: 12, row: 7 },
      { type: 'story', col: 6, row: 8 },
      { type: 'story', col: 15, row: 9 }
    ],
    incidents: [],
    incidentNumber: 0,
    visitedProps: [],
    jarCount: 0,
    dawn: false
  };
}

export function setCursor(state, col, row) {
  const clamped = clampToGrid(col, row, state.gridCols, state.gridRows);
  return { ...state, cursor: clamped };
}

function detectIncident(state) {
  const idx = state.props.findIndex(p => p.col === state.gerald.col && p.row === state.gerald.row);
  if (idx === -1) return state;
  const prop = state.props[idx];
  const incidentNumber = state.incidentNumber + 1;
  const incident = {
    number: incidentNumber,
    type: prop.type,
    message: `${prop.type.charAt(0).toUpperCase() + prop.type.slice(1)} table incident #${incidentNumber}`,
  };
  const visited = state.visitedProps.includes(idx) ? state.visitedProps : [...state.visitedProps, idx];
  const dawn = visited.length === state.props.length;
  return {
    ...state,
    incidentNumber,
    incidents: [incident, ...state.incidents],
    visitedProps: visited,
    jarCount: state.jarCount + 1,
    dawn,
  };
}

export function moveGerald(state, dx, dy) {
  const newCol = state.gerald.col + dx;
  const newRow = state.gerald.row + dy;
  const clamped = clampToGrid(newCol, newRow, state.gridCols, state.gridRows);
  let nextState = { ...state, gerald: clamped };
  nextState = detectIncident(nextState);
  return nextState;
}

export const nudgeGerald = moveGerald;

export function resetToDusk() {
  return createInitialScene();
}
