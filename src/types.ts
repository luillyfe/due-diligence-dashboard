export interface RiskReport {
  asset_id: string;
  risk_level: 'Low' | 'Medium' | 'High' | 'Critical';
  discrepancy_summary: string;
  recommended_actions: string[];
  estimated_capex: number;
}
