import axios from 'axios';
import { getConfig } from './config.js';

function getBaseURL() {
  return getConfig('baseUrl') || 'https://api.mailsquad.com';
}

function getHeaders() {
  const apiKey = getConfig('apiKey');
  if (!apiKey) {
    throw new Error('API key not configured. Run: mailsquad config set --api-key YOUR_KEY');
  }
  return {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  };
}

async function request(method, endpoint, data = null) {
  const baseURL = getBaseURL();
  try {
    const config = {
      method,
      url: `${baseURL}${endpoint}`,
      headers: getHeaders()
    };
    if (data) {
      config.data = data;
    }
    const response = await axios(config);
    return response.data;
  } catch (error) {
    if (error.response?.data?.message) {
      throw new Error(`API Error: ${error.response.data.message}`);
    }
    if (error.message.startsWith('API Error')) throw error;
    throw new Error(`Request failed: ${error.message}`);
  }
}

// ============================================================
// Campaigns
// ============================================================

/**
 * List all campaigns
 */
export async function listCampaigns(params = {}) {
  const queryParams = new URLSearchParams();
  if (params.status) queryParams.append('status', params.status);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.offset) queryParams.append('offset', params.offset);

  const query = queryParams.toString();
  return await request('GET', `/v1/campaigns${query ? '?' + query : ''}`);
}

/**
 * Get a specific campaign by ID
 */
export async function getCampaign(campaignId) {
  return await request('GET', `/v1/campaigns/${campaignId}`);
}

/**
 * Create a new campaign
 */
export async function createCampaign(campaignData) {
  return await request('POST', '/v1/campaigns', campaignData);
}

/**
 * Send a campaign
 */
export async function sendCampaign(campaignId, params = {}) {
  return await request('POST', `/v1/campaigns/${campaignId}/send`, params);
}

// ============================================================
// Contacts
// ============================================================

/**
 * List all contacts
 */
export async function listContacts(params = {}) {
  const queryParams = new URLSearchParams();
  if (params.list) queryParams.append('list', params.list);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.offset) queryParams.append('offset', params.offset);

  const query = queryParams.toString();
  return await request('GET', `/v1/contacts${query ? '?' + query : ''}`);
}

/**
 * Add a contact
 */
export async function addContact(contactData) {
  return await request('POST', '/v1/contacts', contactData);
}

// ============================================================
// Stats
// ============================================================

/**
 * Get campaign statistics
 */
export async function getStats(campaignId = null) {
  const endpoint = campaignId
    ? `/v1/campaigns/${campaignId}/stats`
    : '/v1/stats';
  return await request('GET', endpoint);
}
