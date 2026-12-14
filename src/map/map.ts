import dungeon from '../data/mocks/map/dungeon.json';
import village from '../data/mocks/map/map.json';

export type Tile = { x: number; y: number };

export { village };
export type GameMap = typeof village;
export const maps: GameMap[] = [village, dungeon];
export const startTile = village.spawnpoints.find(({ id }) => id === 'start')!.tile;

export function tileCenter({ x, y }: Tile): [number, number, number] {
  return [x + 0.5, 0, y + 0.5];
}
