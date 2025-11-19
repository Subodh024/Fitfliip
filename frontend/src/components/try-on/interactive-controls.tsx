import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { Slider } from '../ui/slider';

interface InteractiveControlsProps {
  onZoomChange: (zoom: number) => void;
  onRotateChange: (rotation: number) => void;
  onLightingChange: (lighting: number) => void;
  onReset: () => void;
}

export const InteractiveControls: React.FC<InteractiveControlsProps> = ({
  onZoomChange,
  onRotateChange,
  onLightingChange,
  onReset,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [lighting, setLighting] = useState<number>(50);

  const handleZoomChange = (value: number) => {
    setZoom(value);
    onZoomChange(value);
  };

  const handleRotationChange = (value: number) => {
    setRotation(value);
    onRotateChange(value);
  };

  const handleLightingChange = (value: number) => {
    setLighting(value);
    onLightingChange(value);
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setLighting(50);
    onReset();
  };

  return (
    <motion.div 
      className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
        Adjust Your View
      </h3>
      
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm text-gray-700 dark:text-gray-300">Zoom</label>
            <span className="text-sm text-gray-500 dark:text-gray-400">{zoom.toFixed(1)}x</span>
          </div>
          <Slider 
            value={zoom} 
            min={0.5} 
            max={2} 
            step={0.1} 
            onChange={handleZoomChange} 
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm text-gray-700 dark:text-gray-300">Rotation</label>
            <span className="text-sm text-gray-500 dark:text-gray-400">{rotation}°</span>
          </div>
          <Slider 
            value={rotation} 
            min={-180} 
            max={180} 
            step={5} 
            onChange={handleRotationChange} 
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm text-gray-700 dark:text-gray-300">Lighting</label>
            <span className="text-sm text-gray-500 dark:text-gray-400">{lighting}%</span>
          </div>
          <Slider 
            value={lighting} 
            min={0} 
            max={100} 
            step={5} 
            onChange={handleLightingChange} 
          />
        </div>

        <Button 
          onClick={handleReset}
          variant="outline"
          className="w-full mt-2"
        >
          Reset View
        </Button>
      </div>
    </motion.div>
  );
};