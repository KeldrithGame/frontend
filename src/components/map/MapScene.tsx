import { useRef } from 'react';
import { Canvas, useFrame, type Camera, type Size } from '@react-three/fiber';
import { MathUtils, Vector3, type Group } from 'three';
import { type GameMap, tileCenter } from '../../map/map.ts';
import type { PlayerState } from '../../map/types.ts';
import colors from '../../data/mocks/map/mapPalette.json';

const CAMERA = {
  // 0 = stationary camera at the map center
  // 1 = camera fully follows the player
  follow: 0.55,

  // Camera position relative to its focus point
  offset: { x: 4, y: 9, z: 8 },

  // Minimum visible dimensions in world units
  minViewWidth: 8,
  minViewHeight: 8,
};

type Position = [number, number, number];

// Reusable component for rectangular 3D objects
function Box({ position, size, color }: { position: Position; size: Position; color: string }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

// Converts the character-based map data into 3D geometry
function Terrain({ map }: { map: GameMap }) {
  return map.rows.flatMap((row, y) =>
    Array.from(row, (terrain, x) => {
      const [worldX, , worldZ] = tileCenter({ x, y });
      const key = x + ',' + y;

      // Wall
      if (terrain === '#') {
        return (
          <Box
            key={key}
            position={[worldX, 0.34, worldZ]}
            size={[0.98, 0.8, 0.98]}
            color={colors.wall}
          />
        );
      }

      // Water
      if (terrain === '~') {
        return (
          <Box
            key={key}
            position={[worldX, -0.09, worldZ]}
            size={[0.98, 0.12, 0.98]}
            color={colors.water}
          />
        );
      }

      // Floor
      return (
        <Box
          key={key}
          position={[worldX, -0.06, worldZ]}
          size={[0.98, 0.12, 0.98]}
          color={colors.floor}
        />
      );
    }),
  );
}

// Renders objects (NPCs, enemies, connections, items) at their configured location
function Objects({ map }: { map: GameMap }) {
  return (
    <>
      {/* Map connection gate */}
      {map.connections.map(({ id, tile }) => (
        <group key={id} name={id} position={tileCenter(tile)}>
          <Box position={[-0.41, 0.52, 0]} size={[0.12, 1.04, 0.18]} color={colors.gate} />
          <Box position={[0.41, 0.52, 0]} size={[0.12, 1.04, 0.18]} color={colors.gate} />
          <Box position={[0, 1.1, 0]} size={[0.94, 0.12, 0.18]} color={colors.gate} />
        </group>
      ))}

      {/* NPC */}
      {map.placements
        .filter(({ kind }) => kind === 'npc')
        .map(({ id, tile }) => (
          <group key={id} name={id} position={tileCenter(tile)}>
            <mesh position={[0, 0.32, 0]}>
              <cylinderGeometry args={[0.19, 0.24, 0.64, 8]} />
              <meshStandardMaterial color={colors.npc} />
            </mesh>

            <mesh position={[0, 0.73, 0]}>
              <sphereGeometry args={[0.16, 12, 8]} />
              <meshStandardMaterial color={colors.npc} />
            </mesh>
          </group>
        ))}
    </>
  );
}

// Player appearance
function PlayerModel() {
  return (
    <>
      {/* Body */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.19, 0.24, 0.64, 8]} />
        <meshStandardMaterial color={colors.player} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 0.73, 0]}>
        <sphereGeometry args={[0.16, 12, 8]} />
        <meshStandardMaterial color={colors.player} />
      </mesh>
    </>
  );
}

// Camera behavior
function updateCamera(camera: Camera, size: Size, playerPosition: Vector3, map: GameMap) {
  // Fit the desired viewing area into the canvas
  const zoom = Math.min(size.width / CAMERA.minViewWidth, size.height / CAMERA.minViewHeight);

  // Only update the projection when the zoom changes
  if (camera.zoom !== zoom) {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  }

  // Calculate a focus point between the map center and the player
  const focusX = MathUtils.lerp(map.width / 2, playerPosition.x, CAMERA.follow);
  const focusZ = MathUtils.lerp(map.height / 2, playerPosition.z, CAMERA.follow);

  // Position the camera relative to the focus point
  camera.position.set(focusX + CAMERA.offset.x, CAMERA.offset.y, focusZ + CAMERA.offset.z);

  // Point the camera towards the ground
  camera.lookAt(focusX, 0, focusZ);
}

// Calculate how far the current movement has progressed
// Returns a value between 0 (start) and 1 (finished)
function getAnimationProgress(player: PlayerState, now: number): number {
  // No movement yet: display the player at the current tile
  if (!player.lastMove) return 1;

  const elapsed = now - player.lastMove.startedAt;

  return MathUtils.clamp(elapsed / player.lastMove.durationMs, 0, 1);
}

// Displays and animates the player based on the supplied game state
function AnimatedPlayer({ player }: { player: PlayerState }) {
  const actor = useRef<Group>(null);

  // Convert the starting and destination tiles into world coordinates
  const from = new Vector3(...tileCenter(player.lastMove?.from ?? player.tile));
  const to = new Vector3(...tileCenter(player.tile));

  // Update the visual player before every rendered frame
  useFrame(({ camera, size }) => {
    if (!actor.current) return;

    const { position } = actor.current;

    // Calculate animation progress using elapsed time
    const progress = getAnimationProgress(player, performance.now());

    // Interpolate between the starting and destination positions
    position.lerpVectors(from, to, progress);

    // Follow the player's visual position
    updateCamera(camera, size, position, player.map);
  });

  return (
    <group ref={actor} name="player">
      <PlayerModel />
    </group>
  );
}

// Lighting
function Lighting() {
  return (
    <>
      <hemisphereLight color={colors.light} groundColor={colors.groundLight} intensity={2} />

      <directionalLight color={colors.light} position={[-3, 8, 4]} intensity={2.5} />
    </>
  );
}

// Assemble the map scene of the current game state
export function MapScene({ player }: { player: PlayerState }) {
  return (
    <Canvas
      orthographic
      frameloop="always"
      camera={{ near: 0.1, far: 50 }}
      dpr={[1, 1.5]}
      fallback={<p className="p-5">The map view needs WebGL.</p>}
    >
      <color attach="background" args={[colors.background]} />

      <Lighting />
      <Terrain map={player.map} />
      <Objects map={player.map} />
      <AnimatedPlayer player={player} />
    </Canvas>
  );
}
