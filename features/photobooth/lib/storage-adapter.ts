import type { SavedStripItem } from "../types/photobooth";

/**
 * Storage contract for saved photo strips.
 * Swap `MemorySessionStorageAdapter` with a `SupabaseStorageAdapter` or
 * `CloudflareR2StorageAdapter` when enabling cloud persistence & QR share links.
 */
export interface PhotoStorageAdapter {
  list(): Promise<SavedStripItem[]>;
  save(item: SavedStripItem): Promise<SavedStripItem[]>;
  remove(id: string): Promise<SavedStripItem[]>;
}

export class MemorySessionStorageAdapter implements PhotoStorageAdapter {
  private items: SavedStripItem[] = [];

  async list(): Promise<SavedStripItem[]> {
    return [...this.items];
  }

  async save(item: SavedStripItem): Promise<SavedStripItem[]> {
    this.items = [item, ...this.items];
    return [...this.items];
  }

  async remove(id: string): Promise<SavedStripItem[]> {
    this.items = this.items.filter((entry) => entry.id !== id);
    return [...this.items];
  }
}
