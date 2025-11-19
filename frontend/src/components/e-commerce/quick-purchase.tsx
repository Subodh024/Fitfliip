import { useState } from "react";
import { Button } from "../ui/button";
import { motion } from "framer-motion";

interface Product {
  id: string;
  name: string;
  price: number;
  brand: string;
  size: string;
  color: string;
  imageUrl: string;
}

interface QuickPurchaseProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  recommendedSize?: string;
}

export function QuickPurchase({ product, onAddToCart, onBuyNow, recommendedSize }: QuickPurchaseProps) {
  const [selectedSize, setSelectedSize] = useState<string>(recommendedSize || product.size);
  const [quantity, setQuantity] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);

  const availableSizes = ["XS", "S", "M", "L", "XL", "XXL"];

  const handleAddToCart = () => {
    onAddToCart({ ...product, size: selectedSize }, quantity);
  };

  const handleBuyNow = () => {
    onBuyNow({ ...product, size: selectedSize }, quantity);
  };

  return (
    <motion.div 
      className="fixed bottom-0 left-0 right-0 bg-white dark:bg-neutral-900 rounded-t-xl shadow-lg p-4 z-50"
      initial={{ y: isExpanded ? 0 : "70%" }}
      animate={{ y: isExpanded ? 0 : "70%" }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div 
        className="w-12 h-1 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto mb-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      ></div>
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-16 h-16 object-cover rounded-md"
          />
          <div className="ml-3">
            <h3 className="font-medium">{product.name}</h3>
            <p className="text-sm text-neutral-500">{product.brand}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-lg">${product.price.toFixed(2)}</p>
          {recommendedSize && (
            <p className="text-xs text-success-600">Recommended size: {recommendedSize}</p>
          )}
        </div>
      </div>
      
      <div className="space-y-4">
        <div>
          <p className="text-sm font-medium mb-2">Size</p>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => (
              <Button
                key={size}
                variant={selectedSize === size ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSize(size)}
              >
                {size}
              </Button>
            ))}
          </div>
        </div>
        
        <div>
          <p className="text-sm font-medium mb-2">Quantity</p>
          <div className="flex items-center">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
            >
              -
            </Button>
            <span className="mx-4 min-w-[2rem] text-center">{quantity}</span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(quantity + 1)}
            >
              +
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={handleAddToCart}>
            Add to Cart
          </Button>
          <Button onClick={handleBuyNow}>
            Buy Now
          </Button>
        </div>
      </div>
    </motion.div>
  );
}