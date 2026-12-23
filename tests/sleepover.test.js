import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampToGrid,
  createInitialScene,
  setCursor,
  moveGerald,
  resetToDusk,
  DEFAULT_GRID_COLS,
  DEFAULT_GRID_ROWS
} from '../src/sleepover.js';

test('clampToGrid clamps out-of-range positions', () => {
  assert.deepEqual(clampToGrid(-1, 5), { col: 0, row: 5 });
  assert.deepEqual(clampToGrid(0, -2), { col: 0, row: 0 });
  assert.deepEqual(
    clampToGrid(DEFAULT_GRID_COLS + 5, DEFAULT_GRID_ROWS + 3),
    { col: DEFAULT_GRID_COLS - 1, row: DEFAULT_GRID_ROWS - 1 }
  );
});

test('createInitialScene returns a valid scene', () => {
  const scene = createInitialScene();
  assert.equal(scene.gridCols, DEFAULT_GRID_COLS);
  assert.equal(scene.gridRows, DEFAULT_GRID_ROWS);
  assert.equal(scene.gerald.col, 5);
  assert.equal(scene.gerald.row, 5);
  assert.ok(scene.props.length > 0);
  assert.equal(scene.incidents.length, 0);
  assert.equal(scene.incidentNumber, 0);
  assert.equal(scene.visitedProps.length, 0);
  assert.equal(scene.jarCount, 0);
  assert.equal(scene.dawn, false);
});

test('setCursor clamps and keeps state shape', () => {
  const scene = createInitialScene();
  const next = setCursor(scene, -2, 99);
  assert.equal(next.cursor.col, 0);
  assert.equal(next.cursor.row, DEFAULT_GRID_ROWS - 1);
  assert.equal(next.gerald.col, scene.gerald.col);
});

test('moveGerald moves and clamps', () => {
  let scene = createInitialScene();
  scene = moveGerald(scene, 2, -1);
  assert.equal(scene.gerald.col, 7);
  assert.equal(scene.gerald.row, 4);
  scene = moveGerald(scene, 20, 0);
  assert.equal(scene.gerald.col, DEFAULT_GRID_COLS - 1);
});

test('moveGerald onto prop triggers incident and numbering', () => {
  let scene = createInitialScene();
  scene = moveGerald(scene, -2, -2);
  assert.equal(scene.incidents.length, 1);
  assert.equal(scene.incidents[0].number, 1);
  assert.equal(scene.incidents[0].type, 'snack');
  assert.equal(scene.jarCount, 1);
  assert.equal(scene.visitedProps.length, 1);
  assert.equal(scene.dawn, false);
});

test('visiting all props sets dawn', () => {
  let scene = createInitialScene();
  const props = scene.props.slice();
  for (let i = 0; i < props.length; i++) {
    const prop = props[i];
    scene = { ...scene, gerald: { col: prop.col, row: prop.row } };
    scene = moveGerald(scene, 0, 0);
  }
  assert.equal(scene.visitedProps.length, scene.props.length);
  assert.equal(scene.dawn, true);
});

test('resetToDusk returns initial state', () => {
  let scene = createInitialScene();
  scene = moveGerald(scene, -2, -2);
  const reset = resetToDusk();
  assert.equal(reset.incidents.length, 0);
  assert.equal(reset.incidentNumber, 0);
  assert.equal(reset.visitedProps.length, 0);
  assert.equal(reset.jarCount, 0);
  assert.equal(reset.dawn, false);
  assert.deepEqual(reset.gerald, { col: 5, row: 5 });
});
