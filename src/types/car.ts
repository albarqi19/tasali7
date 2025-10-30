export interface CarPart {
  name: string;
  nameAr: string;
  condition: 'working' | 'damaged' | 'missing' | 'unknown';
  notes?: string;
}

export interface Car {
  id: string;
  make: string; // الماركة (تويوتا، مازدا، الخ)
  model: string; // الموديل (كامري، كورولا، الخ)
  year?: number;
  color: string;
  colorAr: string;
  vin?: string; // رقم الهيكل
  workingParts: CarPart[];
  damagedParts: CarPart[];
  images: string[]; // base64 أو URLs
  notes?: string;
  addedDate: string;
  addMethod: 'manual' | 'ai';
}

export interface GeminiAnalysisResult {
  make: string;
  model: string;
  year?: number;
  color: string;
  colorAr: string;
  workingParts: CarPart[];
  damagedParts: CarPart[];
  confidence: number;
  notes?: string;
}
