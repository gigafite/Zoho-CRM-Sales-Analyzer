import axios, { AxiosInstance } from 'axios';

interface ZohoConfig {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  redirectUri: string;
  baseUrl: string; // e.g., https://www.zohoapis.com/crm/v2
}

export class ZohoClient {
  private api: AxiosInstance;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor(private config: ZohoConfig) {
    this.api = axios.create({
      baseURL: config.baseUrl,
    });

    // Request interceptor to handle auth
    this.api.interceptors.request.use(async (req) => {
      if (this.isTokenExpired()) {
        await this.refreshAccessToken();
      }
      req.headers.Authorization = `Zoho-oauthtoken ${this.accessToken}`;
      return req;
    });

    // Response interceptor for rate limits/retries
    this.api.interceptors.response.use(
      (res) => res,
      async (error) => {
        const status = error.response?.status;
        if (status === 429) {
          // Handle Rate Limit (Backoff)
          const retryAfter = parseInt(error.response.headers['retry-after'] || '60', 10);
          console.warn(`Rate limit hit. Retrying in ${retryAfter}s`);
          await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000));
          return this.api.request(error.config);
        }
        return Promise.reject(error);
      }
    );
  }

  private isTokenExpired() {
    return !this.accessToken || Date.now() >= this.tokenExpiry;
  }

  private async refreshAccessToken() {
    try {
      const url = `https://accounts.zoho.com/oauth/v2/token?refresh_token=${this.config.refreshToken}&client_id=${this.config.clientId}&client_secret=${this.config.clientSecret}&grant_type=refresh_token`;
      const response = await axios.post(url);
      
      this.accessToken = response.data.access_token;
      // Expires in 3600 seconds, subtract 5 mins buffer
      this.tokenExpiry = Date.now() + (response.data.expires_in - 300) * 1000;
      console.log('Zoho access token refreshed');
    } catch (err) {
      console.error('Failed to refresh Zoho token', err);
      throw new Error('Authentication failure');
    }
  }

  // --- Generic Fetcher with Pagination ---
  async fetchAllRecords(module: string, params: Record<string, any> = {}) {
    let page = 1;
    let hasMore = true;
    let allRecords: any[] = [];

    while (hasMore) {
      const response = await this.api.get(`/${module}`, {
        params: { ...params, page, per_page: 200 },
      });

      const data = response.data.data || [];
      allRecords = [...allRecords, ...data];
      
      const info = response.data.info;
      if (info && info.more_records) {
        page++;
      } else {
        hasMore = false;
      }
    }
    return allRecords;
  }

  async getDeals(modifiedSince?: Date) {
    const params = modifiedSince 
      ? { headers: { 'If-Modified-Since': modifiedSince.toISOString() } } 
      : {};
    return this.fetchAllRecords('Deals', params);
  }

  // Use COQL for complex queries if needed
  async query(coql: string) {
    return this.api.post('/coql', { select_query: coql });
  }
}