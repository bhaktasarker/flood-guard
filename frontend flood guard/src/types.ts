export type Role = 'user' | 'authority' | 'admin';
export type RiskLevel = 'low' | 'medium' | 'high';
export type ViewName =
  | 'dashboard'
  | 'monitor'
  | 'predict'
  | 'alerts'
  | 'history'
  | 'reports'
  | 'admin'
  | 'settings'
  | 'about';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at?: number;
}

export interface DistrictForecast {
  n: string;
  division: string;
  la: number;
  lo: number;
  temp: number;
  hum: number;
  rain: number;
  wind?: number;
  code: number;
  rd: number[];
  dates: string[];
  ra: number[];
  discharge: number | null;
  dischargeMean: number | null;
  p: number;
  lvl: RiskLevel;
}

export interface PredictionHistoryItem {
  id: number;
  district: string;
  probability: number;
  risk_level: RiskLevel;
  temp: number | null;
  humidity: number | null;
  rain_today: number | null;
  rain_3d: number | null;
  flow_ratio: number | null;
  created_by: string;
  created_at: number;
}

export interface ModelConfig {
  b: number;
  r: number;
  f: number;
  d: number;
  h: number;
  th: number;
  min: number;
}

export interface TrendPoint {
  date: string;
  rainMm: number;
  flowRatio: number;
  probability: number;
}

export interface CustomLanguage {
  name: string;
  t: Record<string, string>;
}

export interface DivisionStat {
  division: string;
  total: number;
  high: number;
  medium: number;
  low: number;
  avgProbability: number;
}

export interface AnalyticsSummary {
  updatedAt: number;
  avgTemp: number;
  avgRain: number;
  peakFlowRatio: number;
  peakFlowDistrict: string;
  divisions: DivisionStat[];
  topRisk: { district: string; division: string; probability: number; level: RiskLevel }[];
}

export interface OfficialAdvisory {
  id: number;
  district: string;
  severity: RiskLevel;
  title: string;
  message: string;
  author_name: string;
  author_email: string;
  created_at: number;
}
