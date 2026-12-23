import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampToGrid,
  createInitialScene,
  setCursor,
  moveGerald,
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
