import axios from 'axios';
import { config } from '../config';
import { Business, SearchParams } from '../types/business';

interface SerpApiLocalResult {
  title?: string;
  address?: string;
  phone?: string;
  website?: string;
  email?: string;
  rating?: number;
  reviews?: number;
  type?: string;
}

interface SerpApiResponse {
  local_results?: SerpApiLocalResult[];
  error?: string;
  search_metadata?: {
    id: string;
    status: string;
  };
}

/**
 * Validates if a string is a valid email address
 */
function isValidEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates if a string is a valid URL
 */
function isValidWebsite(website: string | null | undefined): boolean {
  if (!website) return false;
  try {
    const url = new URL(website);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Extracts email from business data or searches for it
 */
function extractEmail(result: SerpApiLocalResult): string | null {
  // Direct email from result
  if (result.email && isValidEmail(result.email)) {
    return result.email.trim();
  }
  
  // Sometimes email might be in other fields or need to be constructed
  // For now, return null if not directly available
  return null;
}

/**
 * Converts SerpAPI result to Business object
 */
function convertToBusiness(result: SerpApiLocalResult): Business | null {
  const name = result.title || 'Unknown Business';
  const email = extractEmail(result);
  const website = result.website || null;
  
  // We only want businesses with email but no website
  if (!email || !isValidEmail(email)) {
    return null;
  }
  
  const hasWebsite = website ? isValidWebsite(website) : false;
  
  return {
    name: name.trim(),
    email: email,
    phone: result.phone || null,
    address: result.address || null,
    website: website,
    hasWebsite: hasWebsite,
    emailSent: false,
    emailStatus: 'pending',
  };
}

/**
 * Searches for businesses using SerpAPI
 */
export async function searchBusinesses(params: SearchParams): Promise<Business[]> {
  const { query, location, limit = 50} = params;
  
  try {
    const searchQuery = location ? `${query} ${location}` : query;
    
    // SerpAPI Google Local Results endpoint
    const url = 'https://serpapi.com/search.json';
    const response = await axios.get<SerpApiResponse>(url, {
      params: {
        engine: 'google_local',
        q: searchQuery,
        location: location || config.search.defaultLocation,
        api_key: config.serpapi.apiKey,
        num: limit,
      },
    });

    if (response.data.error) {
      throw new Error(`SerpAPI Error: ${response.data.error}`);
    }

    const localResults = response.data.local_results || [];
    const businesses: Business[] = [];

    for (const result of localResults) {
      const business = convertToBusiness(result);
      if (business && !business.hasWebsite) {
        businesses.push(business);
      }
    }

    // If no businesses found in local_results, try alternative approach
    // Search for businesses and extract contact info from organic results
    if (businesses.length === 0) {
      console.log('No local results found, trying alternative search method...');
      const altBusinesses = await searchBusinessesAlternative(searchQuery, limit);
      businesses.push(...altBusinesses);
    }

    return businesses.slice(0, limit);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`SerpAPI request failed: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Alternative search method using Google Search for business listings
 */
async function searchBusinessesAlternative(query: string, limit: number): Promise<Business[]> {
  try {
    const url = 'https://serpapi.com/search.json';
    const response = await axios.get<SerpApiResponse>(url, {
      params: {
        engine: 'google',
        q: query,
        api_key: config.serpapi.apiKey,
        num: limit,
      },
    });

    // Extract businesses from organic results
    // This is a fallback - actual implementation would parse organic_results
    // For now, return empty array as local_results is preferred
    return [];
  } catch (error) {
    console.error('Alternative search failed:', error);
    return [];
  }
}

/**
 * Filters businesses to only include those with email but no website
 */
export function filterBusinessesWithEmailNoWebsite(businesses: Business[]): Business[] {
  return businesses.filter(
    (business) =>
      business.email &&
      isValidEmail(business.email) &&
      !business.hasWebsite
  );
}

