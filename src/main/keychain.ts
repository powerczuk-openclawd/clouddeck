import keytar from 'keytar';
import { KEYCHAIN_SERVICE, KEYCHAIN_ACCOUNT } from '@shared/constants';

export async function getToken(): Promise<string | null> {
  try {
    return await keytar.getPassword(KEYCHAIN_SERVICE, KEYCHAIN_ACCOUNT);
  } catch (error) {
    console.error('Failed to get token from keychain:', error);
    return null;
  }
}

export async function setToken(token: string): Promise<void> {
  try {
    await keytar.setPassword(KEYCHAIN_SERVICE, KEYCHAIN_ACCOUNT, token);
  } catch (error) {
    console.error('Failed to save token to keychain:', error);
    throw new Error('Failed to save API token securely');
  }
}

export async function deleteToken(): Promise<void> {
  try {
    await keytar.deletePassword(KEYCHAIN_SERVICE, KEYCHAIN_ACCOUNT);
  } catch (error) {
    console.error('Failed to delete token from keychain:', error);
  }
}
