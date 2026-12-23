import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampToGrid,
  createInitialScene,
  setCursor,
  moveGerald,
  placeProp,
  detectIncident,
  DEFAULT_GRID_COLS,
  DEFAULT_GRID_ROWS,
  MAX_INCIDENTS
} from '../src/sleepover.js';

test('clampToGrid clamps out-of-range positions', () => {
  assert.deepEqual(clampToGrid(-1, 5), { col: 0, row: 5 });
  assert.deepEqual(clampToGrid(0, -2), { col: 0, row: 0 });
  assert.deepEqual(
    clampToGrid(DEFAULT_GRID_COLS + 5, DEFAULT_GRID_ROWS + 3),
    { col: DEFAULT_GRID_COLS - 1, row: DEFAULT_GRID_ROWS - 1 }
  );
});

test('createInitialScene returns a valid scene with no incidents', () => {
  const scene = createInitialScene();
  assert.equal(scene.gridCols, DEFAULT_GRID_COLS);
  assert.equal(scene.gridRows, DEFAULT_GRID_ROWS);
  assert.equal(scene.gerald.col, 5);
  assert.equal(scene.gerald.row, 5);
  assert.ok(scene.props.length > 0);
  assert.deepEqual(scene.incidents, []);
  assert.equal(scene.caseNumber, 1);
});

test('placeProp adds a prop within bounds', () => {
  const scene = createInitialScene();
  const next = placeProp(scene, 'snack', 10, 10);
  assert.equal(next.props.length, scene.props.length + 1);
  const added = next.props[next.props.length - 1];
  assert.equal(added.type, 'snack');
  assert.equal(added.col, 10);
  assert.equal(added.row, 10);
});

test('placeProp clamps out-of-range placement', () => {
  const scene = createInitialScene();
  const next = placeProp(scene, 'blanket', -3, 99);
  const added = next.props[next.props.length - 1];
  assert.equal(added.col, 0);
  assert.equal(added.row, DEFAULT_GRID_ROWS - 1);
});

test('placeProp does not place on occupied cell', () => {
  const scene = createInitialScene();
  const existing = scene.props[0];
  const next = placeProp(scene, 'story', existing.col, existing.row);
  assert.equal(next.props.length, scene.props.length);
});

test('moveGerald moves and clamps', () => {
  let scene = createInitialScene();
  scene = moveGerald(scene, 2, -1);
  assert.equal(scene.gerald.col, 7);
  assert.equal(scene.gerald.row, 4);
  assert.equal(scene.incidents.length, 0);
  scene = moveGerald(scene, 20, 0);
  assert.equal(scene.gerald.col, DEFAULT_GRID_COLS - 1);
  assert.equal(scene.incidents.length, 0);
});

test('moveGerald detects incident when landing on prop', () => {
  const state = {
    gridCols: DEFAULT_GRID_COLS,
    gridRows: DEFAULT_GRID_ROWS,
    gerald: { col: 5, row: 5 },
    cursor: { col: 5, row: 5 },
    props: [{ type: 'snack', col: 5, row: 4 }],
    incidents: [],
    caseNumber: 1
  };
  const next = moveGerald(state, 0, -1);
  assert.equal(next.gerald.col, 5);
  assert.equal(next.gerald.row, 4);
  assert.equal(next.incidents.length, 1);
  assert.equal(next.incidents[0].number, 1);
  assert.equal(next.incidents[0].type, 'snack');
  assert.equal(next.incidents[0].col, 5);
  assert.equal(next.incidents[0].row, 4);
  assert.equal(next.caseNumber, 2);
});

test('does not add incident when movement is blocked and on prop', () => {
  const state = {
    gridCols: DEFAULT_GRID_COLS,
    gridRows: DEFAULT_GRID_ROWS,
    gerald: { col: 0, row: 0 },
    cursor: { col: 0, row: 0 },
    props: [{ type: 'blanket', col: 0, row: 0 }],
    incidents: [],
    caseNumber: 1
  };
  const next = moveGerald(state, -1, 0);
  assert.equal(next.gerald.col, 0);
  assert.equal(next.gerald.row, 0);
  assert.equal(next.incidents.length, 0);
  assert.equal(next.caseNumber, 1);
});

test('incident case order is chronological', () => {
  const state = {
    gridCols: DEFAULT_GRID_COLS,
    gridRows: DEFAULT_GRID_ROWS,
    gerald: { col: 5, row: 5 },
    cursor: { col: 5, row: 5 },
    props: [
      { type: 'snack', col: 5, row: 4 },
      { type: 'blanket', col: 5, row: 6 }
    ],
    incidents: [],
    caseNumber: 1
  };
  let next = moveGerald(state, 0, -1);
  next = moveGerald(next, 0, 1);
  next = moveGerald(next, 0, 1);
  assert.equal(next.incidents.length, 2);
  assert.equal(next.incidents[0].number, 1);
  assert.equal(next.incidents[1].number, 2);
  assert.equal(next.incidents[0].type, 'snack');
  assert.equal(next.incidents[1].type, 'blanket');
});

test('incident cap prevents more than MAX_INCIDENTS', () => {
  const state = {
    gridCols: DEFAULT_GRID_COLS,
    gridRows: DEFAULT_GRID_ROWS,
    gerald: { col: 5, row: 5 },
    cursor: { col: 5, row: 5 },
    props: [{ type: 'story', col: 5, row: 4 }],
    incidents: Array.from({ length: MAX_INCIDENTS }, (_, i) => ({
      number: i + 1,
      type: 'snack',
      col: 0,
      row: 0
    })),
    caseNumber: MAX_INCIDENTS + 1
  };
  const next = moveGerald(state, 0, -1);
  assert.equal(next.gerald.col, 5);
  assert.equal(next.gerald.row, 4);
  assert.equal(next.incidents.length, MAX_INCIDENTS);
  assert.equal(next.caseNumber, MAX_INCIDENTS + 1);
});
