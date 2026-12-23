import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampToGrid,
  createInitialScene,
  setCursor,
  moveGerald,
  resetToDusk,
  MAX_INCIDENTS,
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
  assert.equal(scene.dawn, false);
});

test('moveGerald blocked on prop does not trigger incident', () => {
  let scene = createInitialScene();
  scene = { ...scene, gerald: { col: 0, row: 0 }, props: [{ type: 'snack', col: 0, row: 0 }, ...scene.props.slice(1)] };
  const incidentCount = scene.incidents.length;
  const jarCount = scene.jarCount;
  scene = moveGerald(scene, -1, 0);
  assert.equal(scene.incidents.length, incidentCount);
  assert.equal(scene.jarCount, jarCount);
});

test('incident cap triggers dawn after MAX_INCIDENTS', () => {
  let scene = createInitialScene();
  const props = scene.props.slice();
  for (let i = 0; i < MAX_INCIDENTS; i++) {
    const prop = props[i % props.length];
    const adjCol = prop.col > 0 ? prop.col - 1 : prop.col + 1;
    scene = { ...scene, gerald: { col: adjCol, row: prop.row } };
    scene = moveGerald(scene, prop.col - adjCol, 0);
  }
  assert.equal(scene.incidents.length, MAX_INCIDENTS);
  assert.equal(scene.incidentNumber, MAX_INCIDENTS);
  assert.equal(scene.jarCount, MAX_INCIDENTS);
  assert.equal(scene.dawn, true);
});

test('resetToDusk returns initial state', () => {
  let scene = createInitialScene();
  scene = moveGerald(scene, -2, -2);
  const reset = resetToDusk();
  assert.equal(reset.incidents.length, 0);
  assert.equal(reset.incidentNumber, 0);
  assert.equal(reset.jarCount, 0);
  assert.equal(reset.dawn, false);
  assert.deepEqual(reset.gerald, { col: 5, row: 5 });
});
