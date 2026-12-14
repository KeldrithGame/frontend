import { useCallback, useState } from 'react';
import { village, startTile, type Tile } from './map.ts';
import type { PlayerState } from './types.ts';
import { tryMove } from './localMovement.ts';

// Provides the map view with game state and actions
export function useMap() {
  const [player, setPlayer] = useState<PlayerState>({
    map: village,
    tile: startTile,
    lastMove: null,
  });

  // Request movement from the local game logic
  // Could be server-side request later
  const move = useCallback((delta: Tile) => {
    const now = performance.now();

    setPlayer((currentPlayer) => tryMove(currentPlayer, delta, now));
  }, []);

  return {
    player,
    move,
  };
}
