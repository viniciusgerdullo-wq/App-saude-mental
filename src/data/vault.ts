// Cofre local: os dados de saúde ficam criptografados no aparelho (XChaCha20-Poly1305).
// A chave fica no Keychain (iOS) / Keystore (Android) via expo-secure-store e nunca sai do aparelho.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { bytesToHex, hexToBytes, utf8ToBytes, bytesToUtf8 } from '@noble/ciphers/utils.js';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY_NAME = 'amena.vault.key.v1';
const DATA_NAME = 'amena.vault.data.v1';
const isWeb = Platform.OS === 'web';

async function getKey(): Promise<Uint8Array> {
  // Na web (só para a prévia de demonstração) não existe Keychain: a chave fica no navegador.
  const read = isWeb
    ? async () => globalThis.localStorage?.getItem(KEY_NAME) ?? null
    : () => SecureStore.getItemAsync(KEY_NAME);
  const write = isWeb
    ? async (v: string) => globalThis.localStorage?.setItem(KEY_NAME, v)
    : (v: string) => SecureStore.setItemAsync(KEY_NAME, v, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });

  const existing = await read();
  if (existing) return hexToBytes(existing);
  const key = Crypto.getRandomBytes(32);
  await write(bytesToHex(key));
  return key;
}

export async function loadVault<T>(): Promise<T | null> {
  const raw = await AsyncStorage.getItem(DATA_NAME);
  if (!raw) return null;
  try {
    const key = await getKey();
    const nonce = hexToBytes(raw.slice(0, 48));
    const plain = xchacha20poly1305(key, nonce).decrypt(hexToBytes(raw.slice(48)));
    return JSON.parse(bytesToUtf8(plain)) as T;
  } catch {
    return null; // chave perdida (ex.: app reinstalado): começa do zero em vez de travar
  }
}

export async function saveVault<T>(data: T): Promise<void> {
  const key = await getKey();
  const nonce = Crypto.getRandomBytes(24);
  const cipher = xchacha20poly1305(key, nonce).encrypt(utf8ToBytes(JSON.stringify(data)));
  await AsyncStorage.setItem(DATA_NAME, bytesToHex(nonce) + bytesToHex(cipher));
}

/** Apaga dados e chave. Usado em "Apagar todos os meus dados". */
export async function wipeVault(): Promise<void> {
  await AsyncStorage.removeItem(DATA_NAME);
  if (isWeb) globalThis.localStorage?.removeItem(KEY_NAME);
  else await SecureStore.deleteItemAsync(KEY_NAME);
}
