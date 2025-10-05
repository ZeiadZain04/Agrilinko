import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { OrbitControls } from "@react-three/drei";
import { useAudio } from "./lib/stores/useAudio";
import "@fontsource/inter";

// Import panoramic components
import PanoramicViewer from "./components/panoramic/PanoramicViewer";
import NavigationHUD from "./components/ui/NavigationHUD";
import FarmAreaSelector from "./components/ui/FarmAreaSelector";
import InteractiveOverlay from "./components/ui/InteractiveOverlay";

// Loading component
function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-green-900 flex items-center justify-center z-50">
      <div className="text-center text-white">
        <div className="mb-4">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
        <h2 className="text-2xl font-bold mb-2">🌱 Agri Linko</h2>
        <p className="text-lg">Loading your sustainable farm...</p>
      </div>
    </div>
  );
}

// Main App component
function App() {
  const [showCanvas, setShowCanvas] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentArea, setCurrentArea] = useState('overview');

  // Initialize and show canvas
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      setShowCanvas(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', background: '#000' }}>
      {showCanvas && (
        <>
          <Canvas
            camera={{
              position: [0, 0, 0],
              fov: 75,
              near: 0.1,
              far: 1000
            }}
            gl={{
              antialias: true,
              powerPreference: "high-performance"
            }}
          >
            <Suspense fallback={null}>
              {/* Panoramic viewer with 360° environment */}
              <PanoramicViewer currentArea={currentArea} />
              
              {/* OrbitControls for Google Earth-style navigation */}
              <OrbitControls 
                enableZoom={true}
                enablePan={false}
                enableRotate={true}
                minDistance={0.1}
                maxDistance={10}
                rotateSpeed={0.5}
                zoomSpeed={0.8}
                enableDamping={true}
                dampingFactor={0.05}
              />
            </Suspense>
          </Canvas>
          
          {/* Navigation and UI overlays */}
          <NavigationHUD currentArea={currentArea} onAreaChange={setCurrentArea} />
          <FarmAreaSelector currentArea={currentArea} onAreaChange={setCurrentArea} />
          <InteractiveOverlay currentArea={currentArea} />
        </>
      )}
    </div>
  );
}

export default App;
npm install --save-dev @types/react @types/react-