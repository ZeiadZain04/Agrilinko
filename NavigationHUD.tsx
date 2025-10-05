import { useEffect, useState } from 'react';
import { Card, CardContent } from './card';
import { Button } from './button';
import { Badge } from './badge';
import { useFarm } from '../../lib/stores/useFarm';
import { useWeather } from '../../lib/stores/useWeather';

interface NavigationHUDProps {
  currentArea: string;
  onAreaChange: (area: string) => void;
}

export default function NavigationHUD({ currentArea, onAreaChange }: NavigationHUDProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const { resources, sustainabilityScore } = useFarm();
  const { weatherType, timeOfDay } = useWeather();

  // Listen for area navigation events from hotspots
  useEffect(() => {
    const handleNavigation = (e: CustomEvent) => {
      onAreaChange(e.detail.area);
    };

    window.addEventListener('navigateToArea', handleNavigation as EventListener);
    return () => window.removeEventListener('navigateToArea', handleNavigation as EventListener);
  }, [onAreaChange]);

  const getAreaDisplayName = (area: string) => {
    const names: Record<string, string> = {
      overview: 'Farm Overview',
      greenhouse: 'Greenhouses',
      traditional: 'Traditional Farm',
      vertical: 'Vertical Farming',
      hydroponics: 'Hydroponics',
      aquaponics: 'Aquaponics',
      machinery: 'Smart Systems'
    };
    return names[area] || area;
  };

  const getAreaIcon = (area: string) => {
    const icons: Record<string, string> = {
      overview: '🏡',
      greenhouse: '🏠',
      traditional: '🌾',
      vertical: '🏢',
      hydroponics: '💧',
      aquaponics: '🐟',
      machinery: '🚜'
    };
    return icons[area] || '🌱';
  };

  if (!isVisible) {
    return (
      <Button
        className="fixed top-4 left-4 z-50 bg-black/80 hover:bg-black/90 text-white border-cyan-500/50"
        onClick={() => setIsVisible(true)}
      >
        Show Navigation
      </Button>
    );
  }

  return (
    <div className="fixed top-4 left-4 right-4 z-40 pointer-events-auto">
      {/* Top navigation bar */}
      <Card className="bg-black/90 backdrop-blur-md border-cyan-500/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            {/* Current location */}
            <div className="flex items-center gap-3">
              <div className="text-2xl">{getAreaIcon(currentArea)}</div>
              <div>
                <h1 className="text-xl font-bold text-white">
                  {getAreaDisplayName(currentArea)}
                </h1>
                <p className="text-sm text-gray-400">
                  Use mouse to look around • Click hotspots to navigate
                </p>
              </div>
            </div>

            {/* Status indicators */}
            <div className="flex items-center gap-4">
              <div className="flex gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <span className="text-blue-400">💧</span>
                  <span className="text-white">{resources.water}%</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-green-400">🌱</span>
                  <span className="text-white">{resources.nutrients}%</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-yellow-400">⚡</span>
                  <span className="text-white">{resources.energy}%</span>
                </div>
              </div>
              
              <Badge 
                variant="outline" 
                className={`text-sm ${sustainabilityScore >= 80 ? 'text-green-400 border-green-400' : 
                  sustainabilityScore >= 60 ? 'text-yellow-400 border-yellow-400' : 'text-red-400 border-red-400'}`}
              >
                Sustainability: {sustainabilityScore}
              </Badge>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsVisible(false)}
                className="text-white hover:bg-white/20"
              >
                Hide
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation controls */}
      {showControls && (
        <Card className="bg-black/80 backdrop-blur-md border-cyan-500/30 mt-2">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div className="text-white text-sm">
                <div className="font-semibold mb-1">Navigation Controls:</div>
                <div className="flex gap-4 text-xs text-gray-300">
                  <span><strong>Drag:</strong> Look around</span>
                  <span><strong>Scroll:</strong> Zoom in/out</span>
                  <span><strong>Click Hotspots:</strong> Navigate</span>
                  <span><strong>Click Objects:</strong> Interact</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="text-xs text-gray-400">
                  Weather: {weatherType} | Time: {Math.floor(timeOfDay)}:00
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowControls(false)}
                  className="text-gray-400 hover:bg-white/10 text-xs"
                >
                  ✕
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Area-specific tips */}
      <AreaTips currentArea={currentArea} />
    </div>
  );
}

interface AreaTipsProps {
  currentArea: string;
}

function AreaTips({ currentArea }: AreaTipsProps) {
  const [showTips, setShowTips] = useState(true);

  const tips: Record<string, string[]> = {
    overview: [
      'Click on the glowing hotspots to visit different farm areas',
      'Each area demonstrates different sustainable farming methods'
    ],
    greenhouse: [
      'Click on sensors to see climate data',
      'Controlled environment allows year-round growing',
      'Notice how temperature and humidity are monitored'
    ],
    traditional: [
      'Look for soil sensors throughout the field',
      'Weather station monitors environmental conditions',
      'Sprinkler systems provide efficient irrigation'
    ],
    vertical: [
      'Observe the LED lighting systems for each level',
      'Vertical farming uses 95% less land than traditional methods',
      'Each tower can produce crops equivalent to several acres'
    ],
    hydroponics: [
      'Click on the nutrient monitoring systems',
      'Plants grow in water with dissolved nutrients',
      'Uses 90% less water than soil-based farming'
    ],
    aquaponics: [
      'Watch the fish swimming in the tanks below',
      'Fish waste provides nutrients for plants above',
      'This creates a sustainable closed-loop system'
    ],
    machinery: [
      'Explore the automated control systems',
      'Sensors and AI optimize farming conditions',
      'Remote monitoring allows precision agriculture'
    ]
  };

  if (!showTips) return null;

  return (
    <Card className="bg-gradient-to-r from-blue-900/40 to-green-900/40 backdrop-blur-md border-cyan-400/30 mt-2">
      <CardContent className="p-3">
        <div className="flex justify-between items-start">
          <div>
            <div className="text-cyan-400 font-semibold text-sm mb-2 flex items-center gap-2">
              💡 Tips for {getAreaDisplayName(currentArea)}
            </div>
            <ul className="text-xs text-gray-200 space-y-1">
              {(tips[currentArea] || []).map((tip, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowTips(false)}
            className="text-gray-400 hover:bg-white/10 text-xs ml-4"
          >
            ✕
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function getAreaDisplayName(area: string) {
  const names: Record<string, string> = {
    overview: 'Farm Overview',
    greenhouse: 'Greenhouses',
    traditional: 'Traditional Farm',
    vertical: 'Vertical Farming',
    hydroponics: 'Hydroponics',
    aquaponics: 'Aquaponics',
    machinery: 'Smart Systems'
  };
  return names[area] || area;
}