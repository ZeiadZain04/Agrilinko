import { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

interface HotspotMarkersProps {
  currentArea: string;
}

interface Hotspot {
  id: string;
  name: string;
  position: [number, number, number];
  targetArea: string;
  description: string;
  icon: string;
}

export default function HotspotMarkers({ currentArea }: HotspotMarkersProps) {
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null);
  const { camera } = useThree();

  // Define hotspots for each area
  const hotspots = getHotspotsForArea(currentArea);

  return (
    <group>
      {hotspots.map((hotspot) => (
        <HotspotMarker
          key={hotspot.id}
          hotspot={hotspot}
          isHovered={hoveredHotspot === hotspot.id}
          onHover={setHoveredHotspot}
          camera={camera}
        />
      ))}
    </group>
  );
}

interface HotspotMarkerProps {
  hotspot: Hotspot;
  isHovered: boolean;
  onHover: (id: string | null) => void;
  camera: THREE.Camera;
}

function HotspotMarker({ hotspot, isHovered, onHover, camera }: HotspotMarkerProps) {
  const markerRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (markerRef.current) {
      // Make marker face camera
      markerRef.current.lookAt(camera.position);
      
      // Pulsing animation
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      markerRef.current.scale.setScalar(pulse);
    }
    
    if (pulseRef.current) {
      // Outer pulse ring
      const ringPulse = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.2;
      pulseRef.current.scale.setScalar(ringPulse);
      (pulseRef.current.material as THREE.MeshBasicMaterial).opacity = 0.3 + Math.sin(state.clock.elapsedTime * 1.5) * 0.2;
    }
  });

  const handleClick = () => {
    // Navigate to target area
    window.dispatchEvent(new CustomEvent('navigateToArea', {
      detail: { area: hotspot.targetArea }
    }));
  };

  return (
    <group position={hotspot.position}>
      {/* Outer pulse ring */}
      <mesh
        ref={pulseRef}
        onPointerOver={() => onHover(hotspot.id)}
        onPointerOut={() => onHover(null)}
      >
        <ringGeometry args={[1.5, 2, 16]} />
        <meshBasicMaterial color="#00CED1" transparent opacity={0.3} />
      </mesh>

      {/* Main hotspot marker */}
      <mesh
        ref={markerRef}
        onClick={handleClick}
        onPointerOver={() => onHover(hotspot.id)}
        onPointerOut={() => onHover(null)}
      >
        <circleGeometry args={[1, 16]} />
        <meshBasicMaterial color={isHovered ? "#FFD700" : "#00CED1"} />
      </mesh>

      {/* Hotspot label */}
      <Html
        position={[0, 2, 0]}
        center
        distanceFactor={50}
        style={{
          opacity: isHovered ? 1 : 0.8,
          transition: 'opacity 0.2s',
          pointerEvents: 'none'
        }}
      >
        <div className="bg-black/80 text-white px-3 py-1 rounded-lg text-sm font-semibold border border-cyan-500/50 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <span>{hotspot.icon}</span>
            <span>{hotspot.name}</span>
          </div>
          {isHovered && (
            <div className="text-xs text-gray-300 mt-1">
              {hotspot.description}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}

// Define hotspots for each farm area
function getHotspotsForArea(area: string): Hotspot[] {
  const allHotspots: Record<string, Hotspot[]> = {
    overview: [
      {
        id: 'to-greenhouse',
        name: 'Greenhouses',
        position: [-30, 0, -20],
        targetArea: 'greenhouse',
        description: 'Climate-controlled growing environment',
        icon: '🏠'
      },
      {
        id: 'to-traditional',
        name: 'Traditional Farm',
        position: [30, 0, -20],
        targetArea: 'traditional',
        description: 'Open field sustainable farming',
        icon: '🌾'
      },
      {
        id: 'to-vertical',
        name: 'Vertical Farm',
        position: [0, 10, -30],
        targetArea: 'vertical',
        description: 'Space-efficient vertical growing',
        icon: '🏢'
      },
      {
        id: 'to-hydroponics',
        name: 'Hydroponics',
        position: [-20, -5, -35],
        targetArea: 'hydroponics',
        description: 'Soil-less growing systems',
        icon: '💧'
      },
      {
        id: 'to-aquaponics',
        name: 'Aquaponics',
        position: [20, -5, -35],
        targetArea: 'aquaponics',
        description: 'Fish and plant integration',
        icon: '🐟'
      },
      {
        id: 'to-machinery',
        name: 'Smart Systems',
        position: [0, 0, -50],
        targetArea: 'machinery',
        description: 'Automated farm technology',
        icon: '🚜'
      }
    ],
    
    greenhouse: [
      {
        id: 'back-to-overview',
        name: 'Farm Overview',
        position: [0, 5, 40],
        targetArea: 'overview',
        description: 'Return to main farm view',
        icon: '🏡'
      },
      {
        id: 'to-traditional',
        name: 'Traditional Farm',
        position: [25, 0, -10],
        targetArea: 'traditional',
        description: 'Visit open field farming',
        icon: '🌾'
      },
      {
        id: 'to-hydroponics',
        name: 'Hydroponics',
        position: [-25, 0, -10],
        targetArea: 'hydroponics',
        description: 'Compare with hydroponic systems',
        icon: '💧'
      }
    ],
    
    traditional: [
      {
        id: 'back-to-overview',
        name: 'Farm Overview',
        position: [0, 5, 30],
        targetArea: 'overview',
        description: 'Return to main farm view',
        icon: '🏡'
      },
      {
        id: 'to-greenhouse',
        name: 'Greenhouses',
        position: [-30, 0, 0],
        targetArea: 'greenhouse',
        description: 'Visit controlled environment',
        icon: '🏠'
      },
      {
        id: 'to-machinery',
        name: 'Smart Systems',
        position: [30, 0, -10],
        targetArea: 'machinery',
        description: 'See automation technology',
        icon: '🚜'
      }
    ],
    
    vertical: [
      {
        id: 'back-to-overview',
        name: 'Farm Overview',
        position: [0, -10, 30],
        targetArea: 'overview',
        description: 'Return to main farm view',
        icon: '🏡'
      },
      {
        id: 'to-hydroponics',
        name: 'Hydroponics',
        position: [15, 0, -5],
        targetArea: 'hydroponics',
        description: 'Compare growing methods',
        icon: '💧'
      }
    ],
    
    hydroponics: [
      {
        id: 'back-to-overview',
        name: 'Farm Overview',
        position: [0, 5, 35],
        targetArea: 'overview',
        description: 'Return to main farm view',
        icon: '🏡'
      },
      {
        id: 'to-aquaponics',
        name: 'Aquaponics',
        position: [20, 0, -15],
        targetArea: 'aquaponics',
        description: 'See fish-plant integration',
        icon: '🐟'
      },
      {
        id: 'to-traditional',
        name: 'Traditional Farm',
        position: [-20, 0, -15],
        targetArea: 'traditional',
        description: 'Compare with soil farming',
        icon: '🌾'
      }
    ],
    
    aquaponics: [
      {
        id: 'back-to-overview',
        name: 'Farm Overview',
        position: [0, 5, 35],
        targetArea: 'overview',
        description: 'Return to main farm view',
        icon: '🏡'
      },
      {
        id: 'to-hydroponics',
        name: 'Hydroponics',
        position: [-20, 0, -15],
        targetArea: 'hydroponics',
        description: 'Compare growing methods',
        icon: '💧'
      }
    ],
    
    machinery: [
      {
        id: 'back-to-overview',
        name: 'Farm Overview',
        position: [0, 10, 40],
        targetArea: 'overview',
        description: 'Return to main farm view',
        icon: '🏡'
      },
      {
        id: 'to-traditional',
        name: 'Traditional Farm',
        position: [-25, 0, 0],
        targetArea: 'traditional',
        description: 'See technology in action',
        icon: '🌾'
      }
    ]
  };

  return allHotspots[area] || [];
}