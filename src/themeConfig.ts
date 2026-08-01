// src/themeConfig.ts
import type { ThemeConfig } from 'antd';

export const brandTheme: ThemeConfig = {
  token: {
    colorPrimary: '#2563eb', // Brand Elevate Blue
    borderRadius: 8,
    fontFamily: 'Inter, system-ui, sans-serif',
    colorBgContainer: '#ffffff',
  },
  components: {
    Button: {
      colorPrimary: '#2563eb',
      algorithm: true,
    },
    Card: {
      boxShadowSecondary: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
    },
  },
};