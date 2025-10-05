import { useRef, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useFarm } from '../../lib/stores/useFarm';
import HotspotMarkers from './HotspotMarkers';
import InteractiveObjects from './InteractiveObjects';

interface PanoramicViewerProps {
  currentArea: string;
}

export default function PanoramicViewer({ currentArea }: PanoramicViewerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  // Use grass texture as panoramic background (placeholder for now)
  const panoramicTexture = useTexture('/textures/grass.png');
  
  // Configure texture for spherical mapping
  useEffect(() => {
    if (panoramicTexture) {
      panoramicTexture.mapping = THREE.EquirectangularReflectionMapping;
      panoramicTexture.wrapS = panoramicTexture.wrapT = THREE.RepeatWrapping;
      panoramicTexture.repeat.set(4, 2);
    }
  }, [panoramicTexture]);

  // Generate panoramic environment based on current area
  const panoramicScene = useMemo(() => {
    const environmentData = getEnvironmentData(currentArea);
    return environmentData;
  }, [currentArea]);

  // Reset camera position when area changes
  useEffect(() => {
    if (camera) {
      camera.position.set(0, 0, 0);
      camera.rotation.set(0, 0, 0);
    }
  }, [currentArea, camera]);

  return (
    <group>
      {/* Panoramic sphere */}
      <mesh ref={meshRef} scale={[-1, 1, 1]}>
        <sphereGeometry args={[500, 64, 32]} />
        <meshBasicMaterial 
          map={panoramicTexture}
          side={THREE.BackSide}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Area-specific 3D elements */}
      <AreaElements area={currentArea} />
      
      {/* Hotspot navigation markers */}
      <HotspotMarkers currentArea={currentArea} />
      
      {/* Interactive objects in the scene */}
      <InteractiveObjects currentArea={currentArea} />

      {/* Ambient lighting for better visibility */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={0.4} />
    </group>
  );
}

// Farm area 3D elements
function AreaElements({ area }: { area: string }) {
  const { sustainabilityScore } = useFarm();

  const elements = useMemo(() => {
    switch (area) {
      case 'greenhouse':
        return <GreenhouseElements />;
      case 'traditional':
        return <TraditionalFarmElements />;
      case 'vertical':
        return <VerticalFarmElements />;
      case 'hydroponics':
        return <HydroponicsElements />;
      case 'aquaponics':
        return <AquaponicsElements />;
      case 'machinery':
        return <MachineryElements />;
      default:
        return <OverviewElements />;
    }
  }, [area]);

  return <group>{elements}</group>;
}

// Individual farm area components
function GreenhouseElements() {
  return (
    <group>
      {/* Greenhouse structure */}
      <mesh position={[0, 0, -20]}>
        <boxGeometry args={[40, 15, 30]} />
        <meshLambertMaterial color="#90EE90" transparent opacity={0.3} />
      </mesh>
      
      {/* Glass panels */}
      <mesh position={[0, 0, -20]}>
        <boxGeometry args={[40.5, 15.5, 30.5]} />
        <meshLambertMaterial color="#E0E0E0" transparent opacity={0.1} wireframe />
      </mesh>
      
      {/* Plants inside */}
      {Array.from({ length: 20 }, (_, i) => (
        <mesh key={i} position={[
          -15 + (i % 5) * 7,
          -6,
          -30 + Math.floor(i / 5) * 8
        ]}>
          <cylinderGeometry args={[0.3, 0.3, 3, 8]} />
          <meshLambertMaterial color="#228B22" />
        </mesh>
      ))}
    </group>
  );
}

function TraditionalFarmElements() {
  return (
    <group>
      {/* Crop rows */}
      {Array.from({ length: 8 }, (_, row) => (
        Array.from({ length: 15 }, (_, col) => (
          <mesh key={`${row}-${col}`} position={[
            -30 + col * 4,
            -8,
            -20 + row * 6
          ]}>
            <cylinderGeometry args={[0.2, 0.2, 2 + Math.random(), 8]} />
            <meshLambertMaterial color={`hsl(${120 + Math.random() * 40}, 70%, 40%)`} />
          </mesh>
        ))
      ))}
      
      {/* Irrigation lines */}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[0, -7, -20 + i * 6]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 60, 8]} />
          <meshLambertMaterial color="#4169E1" />
        </mesh>
      ))}
    </group>
  );
}

function VerticalFarmElements() {
  return (
    <group>
      {/* Vertical tower */}
      <mesh position={[0, 0, -15]}>
        <cylinderGeometry args={[8, 8, 40, 8]} />
        <meshLambertMaterial color="#2F4F4F" />
      </mesh>
      
      {/* Growing levels */}
      {Array.from({ length: 12 }, (_, level) => (
        <group key={level} position={[0, -18 + level * 3, -15]}>
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} position={[
              Math.cos(i * Math.PI / 4) * 6,
              0,
              Math.sin(i * Math.PI / 4) * 6
            ]}>
              <boxGeometry args={[1.5, 0.5, 1]} />
              <meshLambertMaterial color="#32CD32" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function HydroponicsElements() {
  return (
    <group>
      {/* Water tanks */}
      <mesh position={[-15, 0, -25]}>
        <cylinderGeometry args={[5, 5, 10, 8]} />
        <meshLambertMaterial color="#4682B4" />
      </mesh>
      
      {/* Growing channels */}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[0, -5, -20 + i * 4]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 30, 8]} />
          <meshLambertMaterial color="#00CED1" />
        </mesh>
      ))}
      
      {/* Plants in channels */}
      {Array.from({ length: 36 }, (_, i) => (
        <mesh key={i} position={[
          -12 + (i % 6) * 4,
          -4,
          -20 + Math.floor(i / 6) * 4
        ]}>
          <sphereGeometry args={[0.4, 8, 6]} />
          <meshLambertMaterial color="#90EE90" />
        </mesh>
      ))}
    </group>
  );
}

function AquaponicsElements() {
  return (
    <group>
      {/* Fish tanks */}
      <mesh position={[0, -5, -25]}>
        <cylinderGeometry args={[8, 8, 3, 8]} />
        <meshLambertMaterial color="#191970" transparent opacity={0.7} />
      </mesh>
      
      {/* Growing beds above */}
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={i} position={[
          -12 + i * 8,
          2,
          -25
        ]}>
          <boxGeometry args={[6, 1, 12]} />
          <meshLambertMaterial color="#8B4513" />
        </mesh>
      ))}
      
      {/* Fish (moving) */}
      <AnimatedFish />
      
      {/* Plants in beds */}
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position={[
          -15 + (i % 4) * 10 + Math.random() * 2,
          3,
          -30 + Math.floor(i / 4) * 4 + Math.random() * 2
        ]}>
          <sphereGeometry args={[0.5, 6, 4]} />
          <meshLambertMaterial color="#228B22" />
        </mesh>
      ))}
    </group>
  );
}

function MachineryElements() {
  return (
    <group>
      {/* Smart irrigation controller */}
      <mesh position={[0, 0, -20]}>
        <boxGeometry args={[3, 4, 2]} />
        <meshLambertMaterial color="#4169E1" />
      </mesh>
      
      {/* Sensors */}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[
          -20 + (i % 4) * 13,
          -6,
          -15 + Math.floor(i / 4) * 8
        ]}>
          <cylinderGeometry args={[0.2, 0.2, 2, 8]} />
          <meshLambertMaterial color="#FFD700" />
        </mesh>
      ))}
      
      {/* Automated systems */}
      <mesh position={[15, 5, -30]}>
        <boxGeometry args={[8, 6, 4]} />
        <meshLambertMaterial color="#708090" />
      </mesh>
    </group>
  );
}

function OverviewElements() {
  return (
    <group>
      {/* Central farm building */}
      <mesh position={[0, 0, -40]}>
        <boxGeometry args={[20, 12, 15]} />
        <meshLambertMaterial color="#8B4513" />
      </mesh>
      
      {/* Surrounding mini areas */}
      <mesh position={[-25, -2, -20]}>
        <boxGeometry args={[8, 4, 6]} />
        <meshLambertMaterial color="#90EE90" transparent opacity={0.5} />
      </mesh>
      
      <mesh position={[25, -2, -20]}>
        <cylinderGeometry args={[6, 6, 8, 8]} />
        <meshLambertMaterial color="#4682B4" transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

// Animated fish component
function AnimatedFish() {
  const fishRefs = useRef<THREE.Group[]>([]);
  
  useFrame((state) => {
    fishRefs.current.forEach((fish, i) => {
      if (fish) {
        fish.position.x = Math.sin(state.clock.elapsedTime + i) * 6;
        fish.position.z = Math.cos(state.clock.elapsedTime + i * 0.5) * 4 - 25;
        fish.rotation.y = Math.atan2(
          Math.cos(state.clock.elapsedTime + i * 0.5) * 4,
          Math.sin(state.clock.elapsedTime + i) * 6
        );
      }
    });
  });

  return (
    <group>
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} ref={el => { if (el) fishRefs.current[i] = el; }} position={[0, -4, -25]}>
          <mesh>
            <sphereGeometry args={[0.3, 6, 4]} />
            <meshLambertMaterial color="#FF6347" />
          </mesh>
          <mesh position={[0.2, 0, 0]}>
            <coneGeometry args={[0.1, 0.3, 4]} />
            <meshLambertMaterial color="#FF4500" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Get environment configuration for each area
function getEnvironmentData(area: string) {
  const environments = {
    overview: { 
      name: 'Farm Overview',
      description: 'Complete view of your sustainable farm operation',
      weather: 'sunny',
      time: 'morning'
    },
    greenhouse: { 
      name: 'Climate-Controlled Greenhouses',
      description: 'Precision agriculture with controlled environment',
      weather: 'controlled',
      time: 'optimal'
    },
    traditional: { 
      name: 'Traditional Open Field',
      description: 'Classic farming methods with modern sustainability',
      weather: 'natural',
      time: 'daytime'
    },
    vertical: { 
      name: 'Vertical Farming Tower',
      description: 'Space-efficient growing systems',
      weather: 'indoor',
      time: 'artificial'
    },
    hydroponics: { 
      name: 'Hydroponic Systems',
      description: 'Soil-less cultivation with nutrient solutions',
      weather: 'controlled',
      time: 'optimal'
    },
    aquaponics: { 
      name: 'Aquaponics Integration',
      description: 'Fish and plant symbiotic growing system',
      weather: 'controlled',
      time: 'balanced'
    },
    machinery: { 
      name: 'Smart Farm Technology',
      description: 'Automated systems and precision equipment',
      weather: 'monitored',
      time: 'continuous'
    }
  };

  return environments[area as keyof typeof environments] || environments.overview;
}