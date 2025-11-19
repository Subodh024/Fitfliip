import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Bell } from "lucide-react";

interface PriceTrackerProps {
  productId: string;
  currentPrice: number;
  onSetAlert: (productId: string, targetPrice: number) => void;
}

export function PriceTracker({ productId, currentPrice, onSetAlert }: PriceTrackerProps) {
  const [targetPrice, setTargetPrice] = useState<number>(currentPrice * 0.9);
  const [isAlertSet, setIsAlertSet] = useState(false);

  const handleSetAlert = () => {
    onSetAlert(productId, targetPrice);
    setIsAlertSet(true);
  };

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg p-4 shadow-sm">
      <div className="flex items-center mb-3">
        <Bell className="w-5 h-5 mr-2 text-primary-500" />
        <h3 className="font-medium">Price Alert</h3>
      </div>
      
      <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3">
        Get notified when this item drops below your target price
      </p>
      
      <div className="flex items-center gap-2 mb-4">
        <span className="text-sm">$</span>
        <Input
          type="number"
          value={targetPrice}
          onChange={(e) => setTargetPrice(Number(e.target.value))}
          min={1}
          step={0.01}
          disabled={isAlertSet}
          className="flex-1"
        />
      </div>
      
      <div className="flex justify-between items-center">
        <div className="text-sm">
          <span className="text-neutral-500">Current: </span>
          <span className="font-medium">${currentPrice.toFixed(2)}</span>
        </div>
        
        <Button 
          onClick={handleSetAlert} 
          disabled={isAlertSet || targetPrice >= currentPrice}
          size="sm"
        >
          {isAlertSet ? "Alert Set" : "Set Alert"}
        </Button>
      </div>
    </div>
  );
}