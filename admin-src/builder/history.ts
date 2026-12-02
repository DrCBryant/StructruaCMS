export class LayoutHistory {
  private snapshots: string[];
  private position = 0;
  private lastField: Element | null = null;

  constructor(initial: string) {
    this.snapshots = [initial];
  }

  get canUndo(): boolean { return this.position > 0; }
  get canRedo(): boolean { return this.position < this.snapshots.length - 1; }

  record(snapshot: string, field: Element | null = null): void {
    if (this.snapshots[this.position] === snapshot) return;
    this.snapshots.splice(this.position + 1);
    if (field !== null && field === this.lastField) {
      this.snapshots[this.position] = snapshot;
    } else {
      this.snapshots.push(snapshot);
      if (this.snapshots.length > 41) this.snapshots.shift();
      this.position = this.snapshots.length - 1;
    }
    this.lastField = field;
  }

  breakGroup(): void { this.lastField = null; }

  step(direction: -1 | 1): string | null {
    const next = this.position + direction;
    if (next < 0 || next >= this.snapshots.length) return null;
    this.position = next;
    this.lastField = null;
    return this.snapshots[this.position];
  }
}
