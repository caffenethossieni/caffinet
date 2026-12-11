import {
  Account,
  Client,
  ID,
  Permission,
  Query,
  Role,
  Storage,
  Teams,
} from 'appwrite'
import { config, isAppwriteConfigured } from './config'

const client = new Client()

if (isAppwriteConfigured) {
  client.setEndpoint(config.endpoint).setProject(config.projectId)
}

const storage = new Storage(client)

export const account = new Account(client)
export const teams = new Teams(client)

const PAGE_SIZE = 100

function assertConfigured() {
  if (!isAppwriteConfigured) {
    throw new Error('Appwrite پیکربندی نشده است.')
  }
}

/**
 * Storage has no server-side way to query by a name fragment, so we page
 * through the bucket and group files locally by their encoded owner prefix.
 */
export async function fetchAllBucketFiles() {
  assertConfigured()

  const files = []
  let offset = 0

  while (true) {
    const page = await storage.listFiles(config.bucketId, [
      Query.limit(PAGE_SIZE),
      Query.offset(offset),
      Query.orderDesc('$createdAt'),
    ])

    files.push(...page.files)

    if (page.files.length < PAGE_SIZE) break
    offset += page.files.length
  }

  return files
}

export async function uploadBucketFile(file, onProgress) {
  assertConfigured()

  return storage.createFile(
    config.bucketId,
    ID.unique(),
    file,
    [Permission.read(Role.any())],
    undefined,
    (event) => onProgress?.(event.progress ?? 0),
  )
}

export function getDownloadUrl(fileId) {
  assertConfigured()
  return storage.getFileDownload(config.bucketId, fileId)
}


export async function appwriteHealthCheck() {
  console.log('========== APPWRITE HEALTH CHECK ==========');

  // 1. Check configuration
  console.log('Endpoint:', config.endpoint);
  console.log('Project ID:', config.projectId);
  console.log('Bucket ID:', config.bucketId);

  if (!config.endpoint || !config.projectId) {
    console.error('❌ Missing Appwrite configuration');
    return;
  }

  // 2. Check server connectivity
  try {
    const response = await fetch(
      `${config.endpoint.replace(/\/$/, '')}/health`
    );

    const result = await response.json();

    console.log('Server HTTP status:', response.status);
    console.log('Server health:', result);

    if (!response.ok) {
      console.error('❌ Appwrite server health check failed');
      return;
    }

    console.log('✅ Appwrite server is reachable');
  } catch (error) {
    console.error('❌ Cannot reach Appwrite server:', error);
    return;
  }

  // 3. Check project communication
  try {
    const client = new Client()
      .setEndpoint(config.endpoint)
      .setProject(config.projectId);

    const storage = new Storage(client);

    await storage.listFiles(config.bucketId, []);

    console.log('✅ Project and Storage access successful');
  } catch (error) {
    console.error('❌ Project / Storage check failed:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
  }

  console.log('========== HEALTH CHECK FINISHED ==========');
}