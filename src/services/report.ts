import * as fs from 'fs';
import * as path from 'path';
import { Business, ReportData } from '../types/business';

const REPORTS_DIR = path.join(process.cwd(), 'reports');

/**
 * Ensures the reports directory exists
 */
function ensureReportsDirectory(): void {
  if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
  }
}

/**
 * Generates a timestamped filename for the report
 */
function generateReportFilename(): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' + 
                    new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
  return `report_${timestamp}.json`;
}

/**
 * Generates report data from businesses
 */
export function generateReportData(
  searchQuery: string,
  allBusinesses: Business[],
  filteredBusinesses: Business[]
): ReportData {
  const emailsSent = filteredBusinesses.filter((b) => b.emailSent === true).length;
  const emailsFailed = filteredBusinesses.filter((b) => b.emailStatus === 'failed').length;

  return {
    searchQuery,
    timestamp: new Date().toISOString(),
    totalBusinessesFound: allBusinesses.length,
    businessesWithEmailNoWebsite: filteredBusinesses.length,
    emailsSent,
    emailsFailed,
    businesses: filteredBusinesses,
  };
}

/**
 * Saves report data to a JSON file
 */
export async function saveReport(reportData: ReportData): Promise<string> {
  ensureReportsDirectory();
  
  const filename = generateReportFilename();
  const filepath = path.join(REPORTS_DIR, filename);

  try {
    const jsonContent = JSON.stringify(reportData, null, 2);
    fs.writeFileSync(filepath, jsonContent, 'utf-8');
    console.log(`Report saved to: ${filepath}`);
    return filepath;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to save report: ${errorMessage}`);
  }
}

/**
 * Reads a report file by filename
 */
export function readReport(filename: string): ReportData | null {
  const filepath = path.join(REPORTS_DIR, filename);
  
  try {
    if (!fs.existsSync(filepath)) {
      console.error(`Report file not found: ${filepath}`);
      return null;
    }

    const fileContent = fs.readFileSync(filepath, 'utf-8');
    return JSON.parse(fileContent) as ReportData;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Failed to read report: ${errorMessage}`);
    return null;
  }
}
/**
 * Lists all report files in the reports directory
 */
export function listReports(): string[] {
  ensureReportsDirectory();
  
  try {
    const files = fs.readdirSync(REPORTS_DIR);
    return files.filter((file) => file.endsWith('.json')).sort().reverse();
  } catch (error) {
    console.error('Failed to list reports:', error);
    return [];
  }
}

/**
 * Gets the latest report file
 */
export function getLatestReport(): ReportData | null {
  const reports = listReports();
  if (reports.length === 0) {
    return null;
  }
  return readReport(reports[0]);
}

