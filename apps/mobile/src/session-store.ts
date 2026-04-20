import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "rivv.auth.token";

export async function readToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function writeToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
