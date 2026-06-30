export const emailTheme = {
  colors: {
    // Backgrounds (dark)
    pageBg     : '#0a0a0a',
    cardBg     : '#171717',
    headerBg   : '#1f1f1f',
    detailBg   : '#1f1f1f',
    detailBorder: '#2a2a2a',
    footerBg   : '#0a0a0a',

    // Text
    text       : '#fafafa',
    textMuted  : '#a3a3a3',
    textDim    : '#737373',
    textInverse: '#0a0a0a',

    // Accents
    primary    : '#fafafa',
    accent     : '#22c55e',
    success    : '#22c55e',
    warning    : '#f59e0b',
    danger     : '#ef4444',
    info       : '#3b82f6',

    // Borders
    border     : '#2a2a2a',
    borderLight: '#3a3a3a',
  },

  fonts: {
    body: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    mono: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace",
  },

  size: {
    container: '600px',
  },
}

export const headerColorForTenant = (tenant) => {
  const color = tenant?.branding?.primaryColor
  if (!color || color === '#ffffff' || color === '#fff') {
    return emailTheme.colors.accent
  }
  return color
}