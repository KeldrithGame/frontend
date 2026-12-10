import data from '../data/mocks/map/map.json';

export type Tile = { x: number; y: number };

export const map = data;
export const startTile = map.spawnpoints.find(({ id }) => id === 'start')!.tile;

export function terrainAt({ x, y }: Tile) {
  return map.rows[y]?.[x];
}

export function tileCenter({ x, y }: Tile): [number, number, number] {
  return [x + 0.5, 0, y + 0.5];
}
