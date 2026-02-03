import { CLOUDFLARE_API_BASE } from '@shared/constants';
import type {
  CloudflareWorker,
  CloudflarePagesProject,
  CloudflareD1Database,
  CloudflareApiResponse,
  CloudflareData,
} from '@shared/types';

interface VerifyResult {
  success: boolean;
  accountId?: string;
  error?: string;
}

interface Account {
  id: string;
  name: string;
}

async function fetchApi<T>(
  endpoint: string,
  token: string
): Promise<CloudflareApiResponse<T>> {
  const response = await fetch(`${CLOUDFLARE_API_BASE}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.errors?.[0]?.message || `API error: ${response.status}`
    );
  }

  return response.json();
}

export async function verifyToken(token: string): Promise<VerifyResult> {
  try {
    // First verify the token is valid
    const verifyResponse = await fetchApi<{ id: string; status: string }>(
      '/user/tokens/verify',
      token
    );

    if (!verifyResponse.success) {
      return { success: false, error: 'Invalid token' };
    }

    // Get the account ID
    const accountsResponse = await fetchApi<Account[]>('/accounts', token);

    if (!accountsResponse.success || accountsResponse.result.length === 0) {
      return { success: false, error: 'No accounts found for this token' };
    }

    // Use the first account
    const accountId = accountsResponse.result[0].id;

    return { success: true, accountId };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Verification failed',
    };
  }
}

export async function fetchCloudflareData(
  token: string,
  accountId: string | null
): Promise<CloudflareData> {
  if (!accountId) {
    // Try to get account ID first
    const verifyResult = await verifyToken(token);
    if (!verifyResult.success || !verifyResult.accountId) {
      throw new Error('Could not determine account ID');
    }
    accountId = verifyResult.accountId;
  }

  // Fetch all data in parallel
  const [workersResponse, pagesResponse, d1Response] = await Promise.allSettled([
    fetchApi<CloudflareWorker[]>(
      `/accounts/${accountId}/workers/scripts`,
      token
    ),
    fetchApi<CloudflarePagesProject[]>(
      `/accounts/${accountId}/pages/projects`,
      token
    ),
    fetchApi<CloudflareD1Database[]>(
      `/accounts/${accountId}/d1/database`,
      token
    ),
  ]);

  const workers =
    workersResponse.status === 'fulfilled' && workersResponse.value.success
      ? workersResponse.value.result
      : [];

  const pages =
    pagesResponse.status === 'fulfilled' && pagesResponse.value.success
      ? pagesResponse.value.result
      : [];

  const databases =
    d1Response.status === 'fulfilled' && d1Response.value.success
      ? d1Response.value.result
      : [];

  return { workers, pages, databases };
}

export async function listWorkers(
  token: string,
  accountId: string
): Promise<CloudflareWorker[]> {
  const response = await fetchApi<CloudflareWorker[]>(
    `/accounts/${accountId}/workers/scripts`,
    token
  );
  return response.result;
}

export async function listPagesProjects(
  token: string,
  accountId: string
): Promise<CloudflarePagesProject[]> {
  const response = await fetchApi<CloudflarePagesProject[]>(
    `/accounts/${accountId}/pages/projects`,
    token
  );
  return response.result;
}

export async function listD1Databases(
  token: string,
  accountId: string
): Promise<CloudflareD1Database[]> {
  const response = await fetchApi<CloudflareD1Database[]>(
    `/accounts/${accountId}/d1/database`,
    token
  );
  return response.result;
}
