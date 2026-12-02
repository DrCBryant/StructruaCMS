import { describe, expect, it } from 'vitest';
import { LayoutHistory } from './history';

describe('layout history', () => {
  it('groups edits to one field and keeps the initial state', () => {
    const history = new LayoutHistory('initial');
    const field = {} as Element;
    history.record('first', field);
    history.record('second', field);
    expect(history.step(-1)).toBe('initial');
    expect(history.step(1)).toBe('second');
    expect(history.canRedo).toBe(false);
  });

  it('creates a new step after focus changes and drops redo after a new edit', () => {
    const history = new LayoutHistory('initial');
    const field = {} as Element;
    history.record('first', field);
    history.breakGroup();
    history.record('second', field);
    expect(history.step(-1)).toBe('first');
    history.record('replacement');
    expect(history.canRedo).toBe(false);
    expect(history.step(-1)).toBe('first');
    expect(history.step(1)).toBe('replacement');
  });

  it('limits retained snapshots and safely handles boundaries', () => {
    const history = new LayoutHistory('0');
    for (let i = 1; i <= 50; i++) history.record(String(i));
    for (let i = 49; i >= 10; i--) expect(history.step(-1)).toBe(String(i));
    expect(history.canUndo).toBe(false);
    expect(history.step(-1)).toBeNull();
    for (let i = 11; i <= 50; i++) expect(history.step(1)).toBe(String(i));
    expect(history.step(1)).toBeNull();
  });
});
