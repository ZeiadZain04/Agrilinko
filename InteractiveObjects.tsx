import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useFarm } from '../../lib/stores/useFarm';

interface InteractiveObjectsProps {
  currentArea: string;
}

interface InteractiveObject {
  id: string;
  name: string;
  position: [number, number, number];
  type: 'sensor' | 'control' | 'monitor' | 'equipment';
  icon: string;
  data: any;
  controllable: boolean;
}

export default function InteractiveObjects({ currentArea }: InteractiveObjectsProps) {
  const [selectedObject, setSelectedObject] = useState<string | null>(null);
  const objects = getObjectsForArea(currentArea);

  return (
    <group>
      {objects.map((object) => (
        <InteractiveObject
          key={object.id}
          object={object}
          isSelected={selectedObject === object.id}
          onSelect={setSelectedObject}
        />
      ))}
    </group>
  );
}

interface InteractiveObjectProps {
  object: InteractiveObject;
  isSelected: boolean;
  onSelect: (id: string | null) => void;
}

function InteractiveObject({ object, isSelected, onSelect }: InteractiveObjectProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const { resources, updateResources } = useFarm();

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating animation
      meshRef.current.position.y = object.position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
    
    if (glowRef.current) {
      // Pulsing glow effect
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
      glowRef.current.scale.setScalar(pulse);
    }
  });

  const handleClick = () => {
    onSelect(isSelected ? null : object.id);
  };

  const handleControl = (action: string) => {
    switch (action) {
      case 'toggle-irrigation':
        updateResources({ water: resources.water > 50 ? -10 : 15 });
        break;
      case 'adjust-nutrients':
        updateResources({ nutrients: 10 });
        break;
      case 'monitor-growth':
        // Show growth data
        break;
      default:
        break;
    }
    onSelect(null);
  };

  const getObjectColor = () => {
    switch (object.type) {
      case 'sensor': return '#FFD700';
      case 'control': return '#4169E1';
      case 'monitor': return '#32CD32';
      case 'equipment': return '#FF6347';
      default: return '#FFFFFF';
    }
  };

  return (
    <group position={object.position}>
      {/* Glow effect */}
      {isSelected && (
        <mesh ref={glowRef}>
          <sphereGeometry args={[0.8, 16, 12]} />
          <meshBasicMaterial color={getObjectColor()} transparent opacity={0.2} />
        </mesh>
      )}

      {/* Main interactive object */}
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.4, 12, 8]} />
        <meshBasicMaterial color={getObjectColor()} />
      </mesh>

      {/* Object info panel */}
      {isSelected && (
        <Html
          position={[0, 2, 0]}
          center
          distanceFactor={30}
        >
          <ObjectInfoPanel object={object} onControl={handleControl} />
        </Html>
      )}

      {/* Floating label */}
      <Html
        position={[0, 1, 0]}
        center
        distanceFactor={50}
        style={{ pointerEvents: 'none' }}
      >
        <div className="bg-black/70 text-white px-2 py-1 rounded text-xs backdrop-blur-sm">
          {object.icon} {object.name}
        </div>
      </Html>
    </group>
  );
}

interface ObjectInfoPanelProps {
  object: InteractiveObject;
  onControl: (action: string) => void;
}

function ObjectInfoPanel({ object, onControl }: ObjectInfoPanelProps) {
  const { resources } = useFarm();

  return (
    <div className="bg-black/90 text-white p-4 rounded-lg border border-cyan-500/50 backdrop-blur-md min-w-64 max-w-sm">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{object.icon}</span>
        <div>
          <h3 className="font-bold text-lg">{object.name}</h3>
          <p className="text-xs text-gray-400 capitalize">{object.type}</p>
        </div>
      </div>

      {/* Object-specific data */}
      <div className="space-y-2 mb-4">
        {object.type === 'sensor' && (
          <>
            <div className="flex justify-between text-sm">
              <span>Temperature:</span>
              <span className="text-green-400">{22 + Math.random() * 5 | 0}°C</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Humidity:</span>
              <span className="text-blue-400">{60 + Math.random() * 20 | 0}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Soil pH:</span>
              <span className="text-yellow-400">{(6.5 + Math.random() * 1.5).toFixed(1)}</span>
            </div>
          </>
        )}
        
        {object.type === 'control' && (
          <>
            <div className="flex justify-between text-sm">
              <span>Status:</span>
              <span className="text-green-400">Active</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Water Level:</span>
              <span className="text-blue-400">{resources.water}%</span>
            </div>
          </>
        )}
        
        {object.type === 'monitor' && (
          <>
            <div className="flex justify-between text-sm">
              <span>Growth Rate:</span>
              <span className="text-green-400">{85 + Math.random() * 10 | 0}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Health Score:</span>
              <span className="text-yellow-400">{90 + Math.random() * 8 | 0}/100</span>
            </div>
          </>
        )}
        
        {object.type === 'equipment' && (
          <>
            <div className="flex justify-between text-sm">
              <span>Power Usage:</span>
              <span className="text-yellow-400">{100 - resources.energy}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Efficiency:</span>
              <span className="text-green-400">High</span>
            </div>
          </>
        )}
      </div>

      {/* Control buttons */}
      {object.controllable && (
        <div className="space-y-2">
          {object.type === 'control' && (
            <button
              onClick={() => onControl('toggle-irrigation')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm transition-colors"
            >
              Toggle Irrigation
            </button>
          )}
          
          {object.type === 'equipment' && (
            <button
              onClick={() => onControl('adjust-nutrients')}
              className="w-full bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded text-sm transition-colors"
            >
              Adjust Nutrients
            </button>
          )}
          
          <button
            onClick={() => onControl('monitor-growth')}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded text-sm transition-colors"
          >
            View Details
          </button>
        </div>
      )}
    </div>
  );
}

// Define interactive objects for each area
function getObjectsForArea(area: string): InteractiveObject[] {
  const allObjects: Record<string, InteractiveObject[]> = {
    greenhouse: [
      {
        id: 'climate-sensor',
        name: 'Climate Sensor',
        position: [0, 5, -15],
        type: 'sensor',
        icon: '🌡️',
        data: { temp: 24, humidity: 70, co2: 400 },
        controllable: false
      },
      {
        id: 'irrigation-control',
        name: 'Irrigation Controller',
        position: [-10, -2, -20],
        type: 'control',
        icon: '💧',
        data: { status: 'active', flow: 15 },
        controllable: true
      },
      {
        id: 'growth-monitor',
        name: 'Plant Monitor',
        position: [8, -3, -25],
        type: 'monitor',
        icon: '🌱',
        data: { growth: 87, health: 94 },
        controllable: false
      }
    ],
    
    traditional: [
      {
        id: 'soil-sensor',
        name: 'Soil Sensor',
        position: [0, -6, -10],
        type: 'sensor',
        icon: '🌱',
        data: { ph: 6.8, moisture: 65, nutrients: 78 },
        controllable: false
      },
      {
        id: 'sprinkler-control',
        name: 'Sprinkler System',
        position: [-15, -5, -15],
        type: 'control',
        icon: '🚿',
        data: { status: 'scheduled', coverage: 95 },
        controllable: true
      },
      {
        id: 'weather-station',
        name: 'Weather Station',
        position: [20, 5, -5],
        type: 'monitor',
        icon: '🌤️',
        data: { wind: 12, pressure: 1013, forecast: 'sunny' },
        controllable: false
      }
    ],
    
    vertical: [
      {
        id: 'led-control',
        name: 'LED Growth Lights',
        position: [0, 10, -15],
        type: 'equipment',
        icon: '💡',
        data: { spectrum: 'full', intensity: 85, schedule: 'auto' },
        controllable: true
      },
      {
        id: 'nutrient-sensor',
        name: 'Nutrient Sensor',
        position: [-5, 0, -15],
        type: 'sensor',
        icon: '🧪',
        data: { nitrogen: 82, phosphorus: 76, potassium: 88 },
        controllable: false
      }
    ],
    
    hydroponics: [
      {
        id: 'ph-controller',
        name: 'pH Controller',
        position: [-15, 0, -25],
        type: 'equipment',
        icon: '⚗️',
        data: { ph: 6.2, target: 6.5, auto: true },
        controllable: true
      },
      {
        id: 'flow-sensor',
        name: 'Flow Monitor',
        position: [0, -3, -20],
        type: 'sensor',
        icon: '🌊',
        data: { flow: 2.5, pressure: 1.2, temp: 22 },
        controllable: false
      }
    ],
    
    aquaponics: [
      {
        id: 'fish-monitor',
        name: 'Fish Health Monitor',
        position: [0, -3, -25],
        type: 'monitor',
        icon: '🐟',
        data: { count: 24, health: 96, feeding: 'scheduled' },
        controllable: false
      },
      {
        id: 'water-quality',
        name: 'Water Quality Sensor',
        position: [8, -4, -22],
        type: 'sensor',
        icon: '💧',
        data: { ammonia: 0.1, nitrite: 0.05, nitrate: 15 },
        controllable: false
      }
    ],
    
    machinery: [
      {
        id: 'main-controller',
        name: 'Farm Controller',
        position: [0, 0, -20],
        type: 'equipment',
        icon: '🖥️',
        data: { systems: 12, alerts: 0, uptime: 99.8 },
        controllable: true
      },
      {
        id: 'sensor-hub',
        name: 'Sensor Network Hub',
        position: [-10, 2, -30],
        type: 'control',
        icon: '📡',
        data: { sensors: 24, connectivity: 100, data: 'streaming' },
        controllable: true
      }
    ]
  };

  return allObjects[area] || [];
}