import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Badge } from './badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { useFarm } from '../../lib/stores/useFarm';

interface FarmAreaSelectorProps {
  currentArea: string;
  onAreaChange: (area: string) => void;
}

interface FarmArea {
  id: string;
  name: string;
  icon: string;
  description: string;
  category: 'growing' | 'technology' | 'systems';
  sustainability: number;
  efficiency: number;
  features: string[];
}

export default function FarmAreaSelector({ currentArea, onAreaChange }: FarmAreaSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('growing');
  const { sustainabilityScore } = useFarm();

  const farmAreas: FarmArea[] = [
    {
      id: 'overview',
      name: 'Farm Overview',
      icon: '🏡',
      description: 'Complete view of your sustainable farm operation',
      category: 'systems',
      sustainability: 85,
      efficiency: 90,
      features: ['360° Navigation', 'All Systems View', 'Central Hub']
    },
    {
      id: 'greenhouse',
      name: 'Climate Greenhouses',
      icon: '🏠',
      description: 'Precision agriculture with controlled environment',
      category: 'growing',
      sustainability: 92,
      efficiency: 95,
      features: ['Climate Control', 'Year-round Growing', 'Weather Protection']
    },
    {
      id: 'traditional',
      name: 'Traditional Fields',
      icon: '🌾',
      description: 'Open field farming with modern sustainability practices',
      category: 'growing',
      sustainability: 75,
      efficiency: 80,
      features: ['Crop Rotation', 'Natural Sunlight', 'Large Scale']
    },
    {
      id: 'vertical',
      name: 'Vertical Farming',
      icon: '🏢',
      description: 'Space-efficient multi-level growing systems',
      category: 'technology',
      sustainability: 95,
      efficiency: 98,
      features: ['Space Efficient', 'LED Growing', 'Urban Agriculture']
    },
    {
      id: 'hydroponics',
      name: 'Hydroponic Systems',
      icon: '💧',
      description: 'Soil-less cultivation with nutrient solutions',
      category: 'technology',
      sustainability: 88,
      efficiency: 94,
      features: ['Water Efficient', 'Faster Growth', 'Pest Control']
    },
    {
      id: 'aquaponics',
      name: 'Aquaponics Integration',
      icon: '🐟',
      description: 'Fish and plant symbiotic growing ecosystem',
      category: 'systems',
      sustainability: 96,
      efficiency: 92,
      features: ['Closed Loop', 'Dual Production', 'Waste Recycling']
    },
    {
      id: 'machinery',
      name: 'Smart Technology',
      icon: '🚜',
      description: 'Automated systems and precision farm equipment',
      category: 'technology',
      sustainability: 85,
      efficiency: 97,
      features: ['Automation', 'Precision Control', 'Data Analytics']
    }
  ];

  const categorizedAreas = {
    growing: farmAreas.filter(area => area.category === 'growing'),
    technology: farmAreas.filter(area => area.category === 'technology'),
    systems: farmAreas.filter(area => area.category === 'systems')
  };

  const handleAreaSelect = (areaId: string) => {
    onAreaChange(areaId);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <div className="fixed right-4 top-1/2 transform -translate-y-1/2 z-40">
        <Button
          onClick={() => setIsOpen(true)}
          className="bg-black/80 hover:bg-black/90 text-white border-cyan-500/50 p-3 rounded-l-lg rounded-r-none"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <div className="flex flex-col items-center gap-2">
            <span className="text-lg">🗺️</span>
            <span className="text-xs">Navigate</span>
          </div>
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed right-4 top-1/2 transform -translate-y-1/2 z-40 pointer-events-auto">
      <Card className="bg-black/90 backdrop-blur-md border-cyan-500/50 w-80 max-h-[70vh] overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              🌍 Farm Areas
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20"
            >
              ✕
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-4 pt-0">
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-3 bg-gray-800 mb-4">
              <TabsTrigger value="growing" className="text-xs">Growing</TabsTrigger>
              <TabsTrigger value="technology" className="text-xs">Tech</TabsTrigger>
              <TabsTrigger value="systems" className="text-xs">Systems</TabsTrigger>
            </TabsList>
            
            <div className="max-h-80 overflow-y-auto space-y-2">
              {Object.entries(categorizedAreas).map(([category, areas]) => (
                <TabsContent key={category} value={category} className="mt-0">
                  <div className="space-y-2">
                    {areas.map((area) => (
                      <AreaCard
                        key={area.id}
                        area={area}
                        isActive={currentArea === area.id}
                        onClick={() => handleAreaSelect(area.id)}
                      />
                    ))}
                  </div>
                </TabsContent>
              ))}
            </div>
            
            {/* Quick stats */}
            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="text-white text-xs space-y-2">
                <div className="flex justify-between">
                  <span>Farm Sustainability:</span>
                  <Badge variant="outline" className="text-green-400 border-green-400">
                    {sustainabilityScore}%
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>Areas Visited:</span>
                  <span className="text-cyan-400">{farmAreas.length}/7</span>
                </div>
              </div>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

interface AreaCardProps {
  area: FarmArea;
  isActive: boolean;
  onClick: () => void;
}

function AreaCard({ area, isActive, onClick }: AreaCardProps) {
  return (
    <Card 
      className={`cursor-pointer transition-all hover:bg-gray-700/50 ${
        isActive ? 'bg-cyan-900/30 border-cyan-500' : 'bg-gray-800/30 border-gray-600'
      }`}
      onClick={onClick}
    >
      <CardContent className="p-3">
        <div className="flex items-start gap-3">
          <div className="text-2xl">{area.icon}</div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <h3 className={`font-semibold text-sm ${
                isActive ? 'text-cyan-400' : 'text-white'
              }`}>
                {area.name}
              </h3>
              {isActive && (
                <Badge variant="outline" className="text-xs text-cyan-400 border-cyan-400">
                  Current
                </Badge>
              )}
            </div>
            <p className="text-xs text-gray-400 mb-2">
              {area.description}
            </p>
            
            {/* Stats */}
            <div className="flex gap-4 text-xs mb-2">
              <div className="flex items-center gap-1">
                <span className="text-green-400">🌱</span>
                <span className="text-white">{area.sustainability}%</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-blue-400">⚡</span>
                <span className="text-white">{area.efficiency}%</span>
              </div>
            </div>
            
            {/* Features */}
            <div className="flex flex-wrap gap-1">
              {area.features.slice(0, 3).map((feature, index) => (
                <Badge 
                  key={index}
                  variant="outline" 
                  className="text-xs text-gray-300 border-gray-600"
                >
                  {feature}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}