const aliases: Record<string, string> = {
  button: 'nút bấm', 'rpg-dialog': 'dialogue box party panel', 'inventory-grid': 'inventory slot equipment slot',
  'pixel-quest-log': 'quest tracker nhiệm vụ', 'pixel-save-slots': 'save slot lưu game',
  'pixel-skill-tree': 'skill tree kỹ năng', toast: 'achievement toast thông báo',
  input: 'text field ô nhập', dialog: 'modal hộp thoại',
};
function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').replace(/[-_\s]+/g, '');
}

// Lower scores win. Stable sorting preserves editorial order for ties.
export function rank(query: string, title: string, name: string, group: string, description: string) {
  const q = normalize(query);
  if (!q) return 0;
  const names = [normalize(title), normalize(name)];
  if (names.includes(q)) return 0;
  if (names.some(n => n.includes(q))) return 1;
  if (normalize(aliases[name] ?? '').includes(q)) return 2;
  if (normalize(group).includes(q)) return 3;
  return normalize(description).includes(q) ? 4 : Infinity;
}
