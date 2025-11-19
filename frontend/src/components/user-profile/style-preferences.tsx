import { useState } from "react";
import { Button } from "../ui/button";
import { CLOTHING_CATEGORIES } from "../../lib/constants";

interface StylePreferencesProps {
  onSave: (preferences: StylePreferences) => void;
  initialData?: StylePreferences;
}

export interface StylePreferences {
  favoriteCategories: string[];
  favoriteBrands: string[];
  favoriteColors: string[];
  stylePreferences: string[];
}

const POPULAR_BRANDS = [
  "Nike", "Adidas", "Zara", "H&M", "Uniqlo", 
  "Levi's", "Gap", "Calvin Klein", "Ralph Lauren", 
  "Tommy Hilfiger", "Gucci", "Prada", "Versace"
];

const COLORS = [
  "Black", "White", "Red", "Blue", "Green", 
  "Yellow", "Purple", "Pink", "Orange", "Brown", 
  "Gray", "Navy", "Beige", "Burgundy", "Teal"
];

const STYLE_TYPES = [
  "Casual", "Formal", "Sporty", "Vintage", "Bohemian", 
  "Minimalist", "Streetwear", "Business Casual", "Preppy", 
  "Edgy", "Romantic", "Classic", "Trendy"
];

export function StylePreferences({ onSave, initialData }: StylePreferencesProps) {
  const [preferences, setPreferences] = useState<StylePreferences>(
    initialData || {
      favoriteCategories: [],
      favoriteBrands: [],
      favoriteColors: [],
      stylePreferences: [],
    }
  );

  const toggleSelection = (field: keyof StylePreferences, item: string) => {
    setPreferences((prev) => {
      const current = prev[field];
      return {
        ...prev,
        [field]: current.includes(item)
          ? current.filter((i) => i !== item)
          : [...current, item],
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(preferences);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Favorite Categories</h3>
        <div className="flex flex-wrap gap-2">
          {CLOTHING_CATEGORIES.map((category) => (
            <Button
              key={category}
              type="button"
              variant={preferences.favoriteCategories.includes(category) ? "default" : "outline"}
              onClick={() => toggleSelection("favoriteCategories", category)}
              className="rounded-full"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Favorite Brands</h3>
        <div className="flex flex-wrap gap-2">
          {POPULAR_BRANDS.map((brand) => (
            <Button
              key={brand}
              type="button"
              variant={preferences.favoriteBrands.includes(brand) ? "default" : "outline"}
              onClick={() => toggleSelection("favoriteBrands", brand)}
              className="rounded-full"
            >
              {brand}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Favorite Colors</h3>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((color) => (
            <Button
              key={color}
              type="button"
              variant={preferences.favoriteColors.includes(color) ? "default" : "outline"}
              onClick={() => toggleSelection("favoriteColors", color)}
              className="rounded-full"
            >
              {color}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Style Preferences</h3>
        <div className="flex flex-wrap gap-2">
          {STYLE_TYPES.map((style) => (
            <Button
              key={style}
              type="button"
              variant={preferences.stylePreferences.includes(style) ? "default" : "outline"}
              onClick={() => toggleSelection("stylePreferences", style)}
              className="rounded-full"
            >
              {style}
            </Button>
          ))}
        </div>
      </div>

      <Button type="submit" className="w-full">
        Save Preferences
      </Button>
    </form>
  );
}