import { useState } from "react";
import { Button } from "../ui/button";
import { motion } from "framer-motion";

interface ClothingItem {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  brand: string;
  price: number;
  sizes: string[];
}

interface MultiItemTryOnProps {
  userPhotoUrl: string;
  availableItems: ClothingItem[];
  onGenerateTryOn: (items: ClothingItem[]) => Promise<string>;
}

export function MultiItemTryOn({ userPhotoUrl, availableItems, onGenerateTryOn }: MultiItemTryOnProps) {
  const [selectedItems, setSelectedItems] = useState<ClothingItem[]>([]);
  const [tryOnResult, setTryOnResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"front" | "side" | "back">("front");
  const [currentSize, setCurrentSize] = useState<string>("M");

  const toggleItemSelection = (item: ClothingItem) => {
    if (selectedItems.some(i => i.id === item.id)) {
      setSelectedItems(selectedItems.filter(i => i.id !== item.id));
    } else {
      // Only allow one item per category
      const newItems = selectedItems.filter(i => i.category !== item.category);
      setSelectedItems([...newItems, item]);
    }
  };

  const handleGenerateTryOn = async () => {
    if (selectedItems.length === 0) return;
    
    setIsLoading(true);
    try {
      const result = await onGenerateTryOn(selectedItems);
      setTryOnResult(result);
    } catch (error) {
      console.error("Failed to generate try-on:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const categoryItems = availableItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ClothingItem[]>);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <div className="bg-neutral-100 dark:bg-neutral-800 rounded-lg p-6 h-[500px] flex items-center justify-center relative">
          {isLoading ? (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 text-sm text-neutral-500">Generating your outfit...</p>
            </div>
          ) : tryOnResult ? (
            <div className="relative w-full h-full">
              <motion.img 
                src={tryOnResult} 
                alt="Virtual try-on result" 
                className="w-full h-full object-contain"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              />
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                <Button 
                  variant={viewMode === "front" ? "default" : "outline"}
                  onClick={() => setViewMode("front")}
                  size="sm"
                >
                  Front
                </Button>
                <Button 
                  variant={viewMode === "side" ? "default" : "outline"}
                  onClick={() => setViewMode("side")}
                  size="sm"
                >
                  Side
                </Button>
                <Button 
                  variant={viewMode === "back" ? "default" : "outline"}
                  onClick={() => setViewMode("back")}
                  size="sm"
                >
                  Back
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-neutral-500">Select items to try on</p>
              {userPhotoUrl && (
                <img 
                  src={userPhotoUrl} 
                  alt="Your photo" 
                  className="mt-4 max-h-[400px] mx-auto opacity-50"
                />
              )}
            </div>
          )}
        </div>

        {tryOnResult && (
          <div className="bg-neutral-100 dark:bg-neutral-800 rounded-lg p-4">
            <h3 className="font-medium mb-2">Size Selection</h3>
            <div className="flex flex-wrap gap-2">
              {["XS", "S", "M", "L", "XL", "XXL"].map(size => (
                <Button
                  key={size}
                  variant={currentSize === size ? "default" : "outline"}
                  onClick={() => setCurrentSize(size)}
                  size="sm"
                >
                  {size}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div className="bg-neutral-100 dark:bg-neutral-800 rounded-lg p-4">
          <h3 className="font-medium mb-4">Selected Items ({selectedItems.length})</h3>
          <div className="space-y-2">
            {selectedItems.length === 0 ? (
              <p className="text-sm text-neutral-500">No items selected</p>
            ) : (
              selectedItems.map(item => (
                <div key={item.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <img src={item.imageUrl} alt={item.name} className="w-10 h-10 object-cover rounded" />
                    <span className="ml-2 text-sm">{item.name}</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => toggleItemSelection(item)}
                  >
                    Remove
                  </Button>
                </div>
              ))
            )}
          </div>
          <Button 
            onClick={handleGenerateTryOn} 
            className="w-full mt-4" 
            disabled={selectedItems.length === 0 || isLoading}
          >
            Try On Outfit
          </Button>
        </div>

        <div className="space-y-4">
          {Object.entries(categoryItems).map(([category, items]) => (
            <div key={category} className="bg-neutral-100 dark:bg-neutral-800 rounded-lg p-4">
              <h3 className="font-medium mb-2">{category}</h3>
              <div className="grid grid-cols-3 gap-2">
                {items.map(item => (
                  <div 
                    key={item.id} 
                    className={`cursor-pointer rounded-md p-1 border-2 ${
                      selectedItems.some(i => i.id === item.id) 
                        ? "border-primary-500" 
                        : "border-transparent"
                    }`}
                    onClick={() => toggleItemSelection(item)}
                  >
                    <img src={item.imageUrl} alt={item.name} className="w-full aspect-square object-cover rounded" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}