import { useState } from "react";
import { Button } from "../ui/button";

interface SizeComparisonProps {
  productId: string;
  availableSizes: string[];
  onSizeChange: (size: string) => void;
  onCompare: (sizes: string[]) => void;
}

export function SizeComparison({ productId, availableSizes, onSizeChange, onCompare }: SizeComparisonProps) {
  const [selectedSize, setSelectedSize] = useState<string>(availableSizes[0] || "");
  const [comparingSizes, setComparingSizes] = useState<string[]>([]);
  const [isComparing, setIsComparing] = useState(false);

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    onSizeChange(size);
  };

  const toggleSizeComparison = (size: string) => {
    if (comparingSizes.includes(size)) {
      setComparingSizes(comparingSizes.filter(s => s !== size));
    } else if (comparingSizes.length < 2) {
      setComparingSizes([...comparingSizes, size]);
    }
  };

  const startComparison = () => {
    if (comparingSizes.length > 1) {
      setIsComparing(true);
      onCompare(comparingSizes);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-medium mb-2">Select Size</h3>
        <div className="flex flex-wrap gap-2">
          {availableSizes.map((size) => (
            <Button
              key={size}
              variant={selectedSize === size ? "default" : "outline"}
              onClick={() => handleSizeSelect(size)}
              className="min-w-[3rem]"
            >
              {size}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium mb-2">Compare Sizes</h3>
        <p className="text-sm text-neutral-500 mb-2">
          Select up to 2 sizes to compare how they look on you
        </p>
        <div className="flex flex-wrap gap-2">
          {availableSizes.map((size) => (
            <Button
              key={`compare-${size}`}
              variant={comparingSizes.includes(size) ? "default" : "outline"}
              onClick={() => toggleSizeComparison(size)}
              disabled={comparingSizes.length >= 2 && !comparingSizes.includes(size)}
              className="min-w-[3rem]"
            >
              {size}
            </Button>
          ))}
        </div>
        <Button
          onClick={startComparison}
          disabled={comparingSizes.length < 2}
          className="mt-4 w-full"
        >
          Compare Sizes
        </Button>
      </div>

      {isComparing && (
        <div className="mt-6 grid grid-cols-2 gap-4">
          {comparingSizes.map((size) => (
            <div key={`view-${size}`} className="text-center">
              <h4 className="font-medium mb-2">Size {size}</h4>
              <div className="bg-neutral-100 dark:bg-neutral-800 rounded-lg p-4 h-[300px] flex items-center justify-center">
                <div className="text-sm text-neutral-500">
                  Size {size} visualization
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}