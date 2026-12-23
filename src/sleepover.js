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
    ]
  };
}

export function setCursor(state, col, row) {
  const clamped = clampToGrid(col, row, state.gridCols, state.gridRows);
  return { ...state, cursor: clamped };
}

export function moveGerald(state, dx, dy) {
  const newCol = state.gerald.col + dx;
  const newRow = state.gerald.row + dy;
  const clamped = clampToGrid(newCol, newRow, state.gridCols, state.gridRows);
  return { ...state, gerald: clamped };
}

export const nudgeGerald = moveGerald;
