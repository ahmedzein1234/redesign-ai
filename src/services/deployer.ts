import { withRetry } from '../utils/retry';
import { DeploymentError } from '../utils/errors';

const CF_API_BASE = 'https://api.cloudflare.com/client/v4';

interface DeployResult {
  projectName: string;
  previewUrl: string;
  deploymentId: string;
}

/**
 * Deploy HTML to Cloudflare Pages
 */
export async function deployToPages(
  accountId: string,
  apiToken: string,
  projectId: string,
  html: string
): Promise<DeployResult> {
  const projectName = `redesign-${projectId.replace('rd_', '')}`;

  return withRetry(
    async () => {
      // Step 1: Ensure project exists
      await ensureProject(accountId, apiToken, projectName);

      // Step 2: Create deployment
      const deploymentId = await createDeployment(
        accountId,
        apiToken,
        projectName,
        html
      );

      // Step 3: Get preview URL
      const previewUrl = `https://${projectName}.pages.dev`;

      return {
        projectName,
        previewUrl,
        deploymentId,
      };
    },
    { maxAttempts: 2, initialDelay: 2000 }
  );
}

/**
 * Ensure Pages project exists
 */
async function ensureProject(
  accountId: string,
  apiToken: string,
  projectName: string
): Promise<void> {
  // Try to get the project first
  const getResponse = await fetch(
    `${CF_API_BASE}/accounts/${accountId}/pages/projects/${projectName}`,
    {
      headers: {
        Authorization: `Bearer ${apiToken}`,
      },
    }
  );

  if (getResponse.ok) {
    return; // Project exists
  }

  if (getResponse.status !== 404) {
    const error = await getResponse.text();
    throw new DeploymentError(`Failed to check project: ${error}`);
  }

  // Create the project
  const createResponse = await fetch(
    `${CF_API_BASE}/accounts/${accountId}/pages/projects`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: projectName,
        production_branch: 'main',
      }),
    }
  );

  if (!createResponse.ok && createResponse.status !== 409) {
    const error = await createResponse.text();
    throw new DeploymentError(`Failed to create project: ${error}`);
  }
}

/**
 * Create deployment using Direct Upload
 */
async function createDeployment(
  accountId: string,
  apiToken: string,
  projectName: string,
  html: string
): Promise<string> {
  // Create form data with files
  const formData = new FormData();

  // Add the index.html file
  const htmlBlob = new Blob([html], { type: 'text/html' });
  formData.append('file', htmlBlob, 'index.html');

  // Upload using Direct Upload API
  const response = await fetch(
    `${CF_API_BASE}/accounts/${accountId}/pages/projects/${projectName}/deployments`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new DeploymentError(`Deployment failed: ${error}`);
  }

  const data = (await response.json()) as {
    success: boolean;
    result?: { id: string };
    errors?: Array<{ message: string }>;
  };

  if (!data.success || !data.result?.id) {
    throw new DeploymentError(
      `Deployment failed: ${data.errors?.map((e) => e.message).join(', ') || 'Unknown error'}`
    );
  }

  return data.result.id;
}

/**
 * Delete Pages project
 */
export async function deletePages(
  accountId: string,
  apiToken: string,
  projectName: string
): Promise<void> {
  const response = await fetch(
    `${CF_API_BASE}/accounts/${accountId}/pages/projects/${projectName}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${apiToken}`,
      },
    }
  );

  if (!response.ok && response.status !== 404) {
    const error = await response.text();
    throw new DeploymentError(`Failed to delete project: ${error}`);
  }
}
