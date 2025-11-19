import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../ui/select";
import { BODY_SHAPES } from "../../lib/constants";

interface MeasurementFormProps {
  onSave: (measurements: UserMeasurements) => void;
  initialData?: UserMeasurements;
}

export interface UserMeasurements {
  height: number;
  weight: number;
  bodyShape: string;
  bust?: number;
  waist?: number;
  hips?: number;
  inseam?: number;
  shoulderWidth?: number;
}

export function MeasurementForm({ onSave, initialData }: MeasurementFormProps) {
  const [measurements, setMeasurements] = useState<UserMeasurements>(
    initialData || {
      height: 0,
      weight: 0,
      bodyShape: "",
      bust: undefined,
      waist: undefined,
      hips: undefined,
      inseam: undefined,
      shoulderWidth: undefined,
    }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMeasurements((prev) => ({
      ...prev,
      [name]: name === "bodyShape" ? value : Number(value),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(measurements);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="height" className="text-sm font-medium">
            Height (cm)
          </label>
          <Input
            id="height"
            name="height"
            type="number"
            value={measurements.height || ""}
            onChange={handleChange}
            placeholder="Enter your height"
            required
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="weight" className="text-sm font-medium">
            Weight (kg)
          </label>
          <Input
            id="weight"
            name="weight"
            type="number"
            value={measurements.weight || ""}
            onChange={handleChange}
            placeholder="Enter your weight"
            required
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="bodyShape" className="text-sm font-medium">
            Body Shape
          </label>
          <Select
            value={measurements.bodyShape}
            onValueChange={(value) => {
              const event = {
                target: { name: "bodyShape", value }
              } as React.ChangeEvent<HTMLSelectElement>;
              handleChange(event);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select body shape" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Select body shape</SelectItem>
              {BODY_SHAPES.map((shape) => (
                <SelectItem key={shape} value={shape}>
                  {shape}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <label htmlFor="bust" className="text-sm font-medium">
            Bust (cm)
          </label>
          <Input
            id="bust"
            name="bust"
            type="number"
            value={measurements.bust || ""}
            onChange={handleChange}
            placeholder="Optional"
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="waist" className="text-sm font-medium">
            Waist (cm)
          </label>
          <Input
            id="waist"
            name="waist"
            type="number"
            value={measurements.waist || ""}
            onChange={handleChange}
            placeholder="Optional"
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="hips" className="text-sm font-medium">
            Hips (cm)
          </label>
          <Input
            id="hips"
            name="hips"
            type="number"
            value={measurements.hips || ""}
            onChange={handleChange}
            placeholder="Optional"
          />
        </div>
      </div>
      
      <Button type="submit" className="w-full">
        Save Measurements
      </Button>
    </form>
  );
}