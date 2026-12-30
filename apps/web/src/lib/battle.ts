export type Move = 'strike' | 'spell' | 'rest' | 'reset';
export const startBattle = { hp: 82, mp: 65, enemy: 100, damage: 0 };

export function battle(state: typeof startBattle, move: Move) {
  if (move === 'reset') return startBattle;
  if (!state.hp || !state.enemy || (move === 'spell' && state.mp < 40)) return state;
  const damage = Math.min(state.enemy, move === 'spell' ? 45 : move === 'strike' ? 25 : 0);
  const enemy = state.enemy - damage;
  // Rest trades a turn for mana. A defeated foe cannot retaliate.
  return {
    damage, enemy,
    hp: Math.max(0, state.hp - (enemy ? 22 : 0)),
    mp: Math.min(100, state.mp + (move === 'rest' ? 40 : move === 'spell' ? -40 : 0)),
  };
}
