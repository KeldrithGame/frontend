import { useLayoutEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { map, tileCenter, type Tile } from '../../map/map.ts';
import colors from '../../data/mocks/map/mapPalette.json';

const CAMERA = {
  // Camera position relative to the center of the map
  offset: { x: 4, y: 8, z: 8 },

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
function Terrain() {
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

// Renders objects (NPCs, enemies, connections, items) at their configured tile
function Objects() {
  return (
    <>
      {/* Map connection gate */}
      {map.connections.map(({ id, tile }) => (
        <group key={id} name={id} position={tileCenter(tile)} scale={[4.35, 1, 1]}>
          <Box position={[0, 0.48, 0]} size={[0.14, 0.96, 0.22]} color={colors.gate} />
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

// Renders the player at the supplied tile
function Player({ tile }: { tile: Tile }) {
  return (
    <group name="player" position={tileCenter(tile)}>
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
    </group>
  );
}

// Configures a camera looking at the center of the map
function MapCamera() {
  const { get, size } = useThree();

  useLayoutEffect(() => {
    const { camera, invalidate } = get();

    const centerX = map.width / 2;
    const centerZ = map.height / 2;

    // Position the camera with configured offsets relative to the map center
    camera.position.set(centerX + CAMERA.offset.x, CAMERA.offset.y, centerZ + CAMERA.offset.z);

    // Point the camera towards the center of the map
    camera.lookAt(centerX, 0, centerZ);

    // Adjust the zoom to fit the available canvas dimensions
    camera.zoom = Math.min(size.width / CAMERA.minViewWidth, size.height / CAMERA.minViewHeight);

    camera.updateProjectionMatrix();

    // Request a new render after changing the camera
    invalidate();
  }, [get, size.width, size.height]);

  return null;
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

// Assembles the complete map scene
export function MapScene({ tile }: { tile: Tile }) {
  return (
    <Canvas
      orthographic
      frameloop="demand"
      camera={{ near: 0.1, far: 50 }}
      dpr={[1, 1.5]}
      fallback={<p className="p-5">The map view needs WebGL.</p>}
    >
      <color attach="background" args={[colors.background]} />

      <MapCamera />
      <Lighting />
      <Terrain />
      <Objects />
      <Player tile={tile} />
    </Canvas>
  );
}
