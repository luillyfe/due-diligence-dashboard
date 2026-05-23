import { RiskReport } from './types';

const API_URL = 'https://due-diligence-agent-379914986958.us-central1.run.app';

export async function fetchRiskReports(query?: string): Promise<RiskReport[]> {
  try {
    const url = new URL(API_URL);
    if (query) {
      url.searchParams.append('q', query);
    }
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Failed to fetch risk reports:', error);
    throw error;
  }
}
