// src/utils/tokenManager.js
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const TOKEN_KEY = 'accessToken';

export const tokenManager = {
  async set(token) {
    if (Capacitor.isNativePlatform()) {
      await Preferences.set({ key: TOKEN_KEY, value: token });
    } else {
      localStorage.setItem(TOKEN_KEY, token);
    }
  },

  async get() {
    if (Capacitor.isNativePlatform()) {
      const { value } = await Preferences.get({ key: TOKEN_KEY });
      return value;
    } else {
      return localStorage.getItem(TOKEN_KEY);
    }
  },

  async clear() {
    if (Capacitor.isNativePlatform()) {
      await Preferences.remove({ key: TOKEN_KEY });
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }
};