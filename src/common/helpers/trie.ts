
class TrieNode {
  children = new Map<string, TrieNode>();
  doctorIds = new Set<string>();
}

export class Trie {
  private readonly root = new TrieNode();

  insert(value: string, doctorId: string): void {
    const normalized = this.normalize(value);

    if (!normalized) return;

    let node = this.root;

    for (const character of normalized) {
      if (!node.children.has(character)) {
        node.children.set(character, new TrieNode());
      }

      node = node.children.get(character)!;
    }

    node.doctorIds.add(doctorId);
  }

  remove(value: string, doctorId: string): void {
    const normalized = this.normalize(value);

    if (!normalized) return;

    this.removeRecursive(this.root, normalized, doctorId, 0);
  }

  searchPrefix(prefix: string): Set<string> {
    const normalized = this.normalize(prefix);

    if (!normalized) return new Set();

    let node = this.root;

    for (const character of normalized) {
      const child = node.children.get(character);

      if (!child) {
        return new Set();
      }

      node = child;
    }

    const doctorIds = new Set<string>();

    this.collectDoctorIds(node, doctorIds);

    return doctorIds;
  }

  private collectDoctorIds(
    node: TrieNode,
    doctorIds: Set<string>,
  ): void {
    for (const doctorId of node.doctorIds) {
      doctorIds.add(doctorId);
    }

    for (const child of node.children.values()) {
      this.collectDoctorIds(child, doctorIds);
    }
  }

  private removeRecursive(
    node: TrieNode,
    value: string,
    doctorId: string,
    index: number,
  ): boolean {
    if (index === value.length) {
      node.doctorIds.delete(doctorId);

      return node.children.size === 0 && node.doctorIds.size === 0;
    }

    const character = value[index];
    const child = node.children.get(character);

    if (!child) return false;

    const shouldDeleteChild = this.removeRecursive(
      child,
      value,
      doctorId,
      index + 1,
    );

    if (shouldDeleteChild) {
      node.children.delete(character);
    }

    return node.children.size === 0 && node.doctorIds.size === 0;
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}