import { useEffect } from 'react';
import { MapScene } from '../components/map/MapScene.tsx';
import { useMap } from '../map/useMap.ts';

const controls = [
  { key: 'w', keyCode: 'ArrowUp', delta: { x: 0, y: -1 } },
  { key: 'a', keyCode: 'ArrowLeft', delta: { x: -1, y: 0 } },
  { key: 's', keyCode: 'ArrowDown', delta: { x: 0, y: 1 } },
  { key: 'd', keyCode: 'ArrowRight', delta: { x: 1, y: 0 } },
];

export function MapPage() {
  const { player, move } = useMap();

  // Translate keyboard input into movement requests
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      const control = controls.find(
        ({ key, keyCode }) => keyCode === event.key || key === event.key.toLowerCase(),
      );

      if (!control) return;

      event.preventDefault();
      move(control.delta);
    }

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [move]);

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-6">
      <header className="flex shrink-0 flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl">3D Map Prototype</h1>

        <output className="badge badge-outline font-mono">
          {player.map.name} · Tile ({player.tile.x}, {player.tile.y})
        </output>
      </header>

      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0 overflow-hidden">
          <MapScene player={player} />
        </div>
      </div>
    </section>
  );
}
