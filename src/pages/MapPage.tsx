import { MapScene } from '../components/map/MapScene.tsx';
import { startTile } from '../map/map.ts';

export function MapPage() {
  const tile = startTile;

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-6">
      <header className="flex shrink-0 flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl">3D Map Prototype</h1>
      </header>

      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0 overflow-hidden">
          <MapScene tile={tile} />
        </div>
      </div>
    </section>
  );
}
