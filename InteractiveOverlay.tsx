import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { Badge } from './badge';
import Analytics from './Analytics';
import LearningAcademy from './LearningAcademy';
import QuizSystem from './QuizSystem';
import { useFarm } from '../../lib/stores/useFarm';

interface InteractiveOverlayProps {
  currentArea: string;
}

export default function InteractiveOverlay({ currentArea }: InteractiveOverlayProps) {
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [showFloatingDashboard, setShowFloatingDashboard] = useState(true);
  const { resources, sustainabilityScore, cropYield } = useFarm();

  // Area-specific insights
  const getAreaInsights = (area: string) => {
    const insights: Record<string, string[]> = {
      greenhouse: [
        'Climate control maintains optimal growing conditions',
        'CO2 levels are automatically regulated',
        '30% higher yield than traditional farming'
      ],
      traditional: [
        'Crop rotation improves soil health naturally',
        'Beneficial insects provide natural pest control',
        'Weather monitoring prevents crop damage'
      ],
      vertical: [
        'Uses 95% less land than conventional farming',
        'LED lights optimized for plant photosynthesis',
        'Produces food year-round regardless of weather'
      ],
      hydroponics: [
        'Uses 90% less water than soil-based farming',
        'Plants grow 30-50% faster in nutrient solution',
        'Eliminates soil-borne diseases and pests'
      ],
      aquaponics: [
        'Fish waste provides natural fertilizer for plants',
        'Closed-loop system minimizes water waste',
        'Produces both protein and vegetables'
      ],
      machinery: [
        'IoT sensors monitor soil, weather, and crop health',
        'AI algorithms optimize irrigation and fertilization',
        'Precision agriculture reduces resource waste by 40%'
      ]
    };
    return insights[area] || [];
  };

  const getAreaColor = (area: string) => {
    const colors: Record<string, string> = {
      greenhouse: 'green',
      traditional: 'yellow',
      vertical: 'purple',
      hydroponics: 'blue',
      aquaponics: 'cyan',
      machinery: 'orange'
    };
    return colors[area] || 'gray';
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-30">
      {/* Floating mini dashboard */}
      {showFloatingDashboard && (
        <div className="absolute bottom-4 left-4 pointer-events-auto">
          <FloatingDashboard
            currentArea={currentArea}
            onClose={() => setShowFloatingDashboard(false)}
            onOpenPanel={setActivePanel}
          />
        </div>
      )}

      {/* Main interactive panels */}
      {activePanel && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center pointer-events-auto">
          <InteractivePanel
            panelType={activePanel}
            currentArea={currentArea}
            onClose={() => setActivePanel(null)}
          />
        </div>
      )}

      {/* Area-specific educational overlay */}
      <AreaEducationOverlay
        currentArea={currentArea}
        insights={getAreaInsights(currentArea)}
        color={getAreaColor(currentArea)}
      />

      {/* Toggle floating dashboard button */}
      {!showFloatingDashboard && (
        <div className="absolute bottom-4 left-4 pointer-events-auto">
          <Button
            onClick={() => setShowFloatingDashboard(true)}
            className="bg-black/80 hover:bg-black/90 text-white border-cyan-500/50"
          >
            Show Dashboard
          </Button>
        </div>
      )}
    </div>
  );
}

interface FloatingDashboardProps {
  currentArea: string;
  onClose: () => void;
  onOpenPanel: (panel: string) => void;
}

function FloatingDashboard({ currentArea, onClose, onOpenPanel }: FloatingDashboardProps) {
  const { resources, sustainabilityScore } = useFarm();

  return (
    <Card className="bg-black/80 backdrop-blur-md border-cyan-500/50 w-72">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white text-sm">Farm Dashboard</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:bg-white/20 h-6 w-6 p-0"
          >
            ✕
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-blue-900/30 rounded p-2">
            <div className="text-blue-400">Water</div>
            <div className="text-white font-bold">{resources.water}%</div>
          </div>
          <div className="bg-green-900/30 rounded p-2">
            <div className="text-green-400">Nutrients</div>
            <div className="text-white font-bold">{resources.nutrients}%</div>
          </div>
          <div className="bg-yellow-900/30 rounded p-2">
            <div className="text-yellow-400">Energy</div>
            <div className="text-white font-bold">{resources.energy}%</div>
          </div>
          <div className="bg-purple-900/30 rounded p-2">
            <div className="text-purple-400">Sustainability</div>
            <div className="text-white font-bold">{sustainabilityScore}</div>
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            size="sm"
            onClick={() => onOpenPanel('analytics')}
            className="bg-blue-600 hover:bg-blue-700 text-xs"
          >
            📊 Analytics
          </Button>
          <Button
            size="sm"
            onClick={() => onOpenPanel('learning')}
            className="bg-green-600 hover:bg-green-700 text-xs"
          >
            🎓 Learn
          </Button>
          <Button
            size="sm"
            onClick={() => onOpenPanel('quiz')}
            className="bg-purple-600 hover:bg-purple-700 text-xs"
          >
            🧩 Quiz
          </Button>
        </div>

        {/* Current area info */}
        <div className="bg-gray-800/50 rounded p-2">
          <div className="text-cyan-400 text-xs font-semibold">Current Area</div>
          <div className="text-white text-sm">{getAreaName(currentArea)}</div>
        </div>
      </CardContent>
    </Card>
  );
}

interface InteractivePanelProps {
  panelType: string;
  currentArea: string;
  onClose: () => void;
}

function InteractivePanel({ panelType, currentArea, onClose }: InteractivePanelProps) {
  return (
    <div className="bg-black/90 backdrop-blur-md border border-cyan-500/50 rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          {panelType === 'analytics' && <>📊 Farm Analytics</>}
          {panelType === 'learning' && <>🎓 Learning Academy</>}
          {panelType === 'quiz' && <>🧩 Knowledge Quiz</>}
        </h2>
        <Button
          variant="ghost"
          onClick={onClose}
          className="text-white hover:bg-white/20"
        >
          ✕
        </Button>
      </div>
      
      <div className="p-4 overflow-y-auto max-h-[calc(80vh-80px)]">
        {panelType === 'analytics' && <Analytics />}
        {panelType === 'learning' && <LearningAcademy />}
        {panelType === 'quiz' && <QuizSystem />}
      </div>
    </div>
  );
}

interface AreaEducationOverlayProps {
  currentArea: string;
  insights: string[];
  color: string;
}

function AreaEducationOverlay({ currentArea, insights, color }: AreaEducationOverlayProps) {
  const [showInsights, setShowInsights] = useState(false);
  
  useEffect(() => {
    // Show insights when entering a new area
    const timer = setTimeout(() => setShowInsights(true), 1000);
    return () => clearTimeout(timer);
  }, [currentArea]);

  if (!showInsights || insights.length === 0) return null;

  return (
    <div className="absolute top-20 right-4 max-w-sm pointer-events-auto">
      <Card className={`bg-black/80 backdrop-blur-md border-${color}-500/50`}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className={`text-${color}-400 text-sm flex items-center gap-2`}>
              💡 Did you know?
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowInsights(false)}
              className="text-white hover:bg-white/20 h-6 w-6 p-0"
            >
              ✕
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {insights.map((insight, index) => (
              <div key={index} className="text-sm text-gray-200 flex items-start gap-2">
                <span className={`text-${color}-400 mt-0.5`}>•</span>
                <span>{insight}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getAreaName(area: string) {
  const names: Record<string, string> = {
    overview: 'Farm Overview',
    greenhouse: 'Climate Greenhouses',
    traditional: 'Traditional Fields',
    vertical: 'Vertical Farming',
    hydroponics: 'Hydroponic Systems',
    aquaponics: 'Aquaponics Integration',
    machinery: 'Smart Technology'
  };
  return names[area] || area;
}