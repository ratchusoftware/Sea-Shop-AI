/**
 * Sea-Shop design tokens — derived from artifacts/sea-shop/src/index.css
 * Light: deep ocean blue primary, gold accent
 * Dark: gold becomes primary on dark navy background
 */
const colors = {
  light: {
    text: '#1c2639',
    tint: '#003f80',
    background: '#f5f8fa',
    foreground: '#1c2639',
    card: '#ffffff',
    cardForeground: '#1c2639',
    primary: '#003f80',
    primaryForeground: '#ffffff',
    secondary: '#d9e4ea',
    secondaryForeground: '#1c2639',
    muted: '#e1eaee',
    mutedForeground: '#637080',
    accent: '#f2a80c',
    accentForeground: '#003366',
    destructive: '#d62626',
    destructiveForeground: '#ffffff',
    border: '#ccdae0',
    input: '#ccdae0',
  },
  dark: {
    text: '#f5f8fa',
    tint: '#f2a80c',
    background: '#131a26',
    foreground: '#f5f8fa',
    card: '#192132',
    cardForeground: '#f5f8fa',
    primary: '#f2a80c',
    primaryForeground: '#002649',
    secondary: '#26334c',
    secondaryForeground: '#f5f8fa',
    muted: '#26334c',
    mutedForeground: '#8c9db4',
    accent: '#f2a80c',
    accentForeground: '#002649',
    destructive: '#e04d4d',
    destructiveForeground: '#ffffff',
    border: '#26334c',
    input: '#26334c',
  },
  radius: 8,
};

export default colors;
