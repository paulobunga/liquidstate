import { render } from 'solid-js/web';
import { createLiquidStore } from '../src/liquidstate';

type Theme = 'light' | 'dark' | 'auto';

interface ThemeState {
  theme: Theme;
  actualTheme: 'light' | 'dark';
  fontSize: 'small' | 'medium' | 'large';
  colorScheme: 'default' | 'blue' | 'green' | 'purple';
  animations: boolean;
  compactMode: boolean;
  
  // Actions
  setTheme: (theme: Theme) => void;
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  setColorScheme: (scheme: 'default' | 'blue' | 'green' | 'purple') => void;
  toggleAnimations: () => void;
  toggleCompactMode: () => void;
  resetToDefaults: () => void;
  getThemeStyles: () => Record<string, any>;
  saveToStorage: () => void;
  loadFromStorage: () => void;
}

const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
};

const themeStore = createLiquidStore<ThemeState>((set, get) => ({
  theme: 'auto',
  actualTheme: 'light',
  fontSize: 'medium',
  colorScheme: 'default',
  animations: true,
  compactMode: false,
  
  setTheme: (theme: Theme) => {
    const actualTheme = theme === 'auto' ? getSystemTheme() : theme;
    set({ theme, actualTheme });
    get().saveToStorage();
  },
  
  setFontSize: (size: 'small' | 'medium' | 'large') => {
    set({ fontSize: size });
    get().saveToStorage();
  },
  
  setColorScheme: (scheme: 'default' | 'blue' | 'green' | 'purple') => {
    set({ colorScheme: scheme });
    get().saveToStorage();
  },
  
  toggleAnimations: () => {
    set({ animations: !get().animations });
    get().saveToStorage();
  },
  
  toggleCompactMode: () => {
    set({ compactMode: !get().compactMode });
    get().saveToStorage();
  },
  
  resetToDefaults: () => {
    set({
      theme: 'auto',
      actualTheme: getSystemTheme(),
      fontSize: 'medium',
      colorScheme: 'default',
      animations: true,
      compactMode: false
    });
    get().saveToStorage();
  },
  
  getThemeStyles: () => {
    const state = get();
    const isDark = state.actualTheme === 'dark';
    
    const colorSchemes = {
      default: {
        light: { primary: '#2196F3', secondary: '#4CAF50', accent: '#FF9800' },
        dark: { primary: '#1976D2', secondary: '#388E3C', accent: '#F57C00' }
      },
      blue: {
        light: { primary: '#1976D2', secondary: '#2196F3', accent: '#03A9F4' },
        dark: { primary: '#1565C0', secondary: '#1976D2', accent: '#0288D1' }
      },
      green: {
        light: { primary: '#4CAF50', secondary: '#8BC34A', accent: '#CDDC39' },
        dark: { primary: '#388E3C', secondary: '#689F38', accent: '#AFB42B' }
      },
      purple: {
        light: { primary: '#9C27B0', secondary: '#E91E63', accent: '#FF4081' },
        dark: { primary: '#7B1FA2', secondary: '#C2185B', accent: '#F50057' }
      }
    };
    
    const colors = colorSchemes[state.colorScheme][state.actualTheme];
    const fontSizeMultiplier = state.fontSize === 'small' ? 0.875 : state.fontSize === 'large' ? 1.125 : 1;
    const spacingMultiplier = state.compactMode ? 0.75 : 1;
    
    return {
      backgroundColor: isDark ? '#121212' : '#ffffff',
      surfaceColor: isDark ? '#1e1e1e' : '#f5f5f5',
      textColor: isDark ? '#ffffff' : '#000000',
      textSecondaryColor: isDark ? '#b0b0b0' : '#666666',
      borderColor: isDark ? '#333333' : '#e0e0e0',
      primaryColor: colors.primary,
      secondaryColor: colors.secondary,
      accentColor: colors.accent,
      fontSize: `${fontSizeMultiplier}rem`,
      spacing: `${spacingMultiplier}rem`,
      borderRadius: state.compactMode ? '4px' : '8px',
      transition: state.animations ? 'all 0.3s ease' : 'none'
    };
  },
  
  saveToStorage: () => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const state = get();
      const settings = {
        theme: state.theme,
        fontSize: state.fontSize,
        colorScheme: state.colorScheme,
        animations: state.animations,
        compactMode: state.compactMode
      };
      localStorage.setItem('theme-settings', JSON.stringify(settings));
    }
  },
  
  loadFromStorage: () => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = localStorage.getItem('theme-settings');
        if (saved) {
          const settings = JSON.parse(saved);
          const actualTheme = settings.theme === 'auto' ? getSystemTheme() : settings.theme;
          set({
            theme: settings.theme || 'auto',
            actualTheme,
            fontSize: settings.fontSize || 'medium',
            colorScheme: settings.colorScheme || 'default',
            animations: settings.animations !== undefined ? settings.animations : true,
            compactMode: settings.compactMode || false
          });
        }
      } catch (error) {
        console.error('Failed to load theme settings:', error);
      }
    }
  }
}));

// Load settings on initialization
themeStore.loadFromStorage();

// Listen for system theme changes
if (typeof window !== 'undefined' && window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (themeStore.theme === 'auto') {
      themeStore.setTheme('auto');
    }
  });
}

const ThemeToggle = () => {
  const styles = themeStore.getThemeStyles();
  
  return (
    <div style={{
      fontFamily: 'sans-serif',
      backgroundColor: styles.backgroundColor,
      color: styles.textColor,
      minHeight: '100vh',
      padding: styles.spacing,
      transition: styles.transition
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        backgroundColor: styles.surfaceColor,
        borderRadius: styles.borderRadius,
        padding: `calc(${styles.spacing} * 2)`,
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        border: `1px solid ${styles.borderColor}`
      }}>
        <h1 style={{
          color: styles.primaryColor,
          textAlign: 'center',
          marginBottom: `calc(${styles.spacing} * 2)`,
          fontSize: `calc(${styles.fontSize} * 2)`,
          fontWeight: 'bold'
        }}>
          🎨 Theme Toggle Demo
        </h1>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: styles.spacing
        }}>
          {/* Theme Controls */}
          <div style={{
            backgroundColor: styles.backgroundColor,
            padding: styles.spacing,
            borderRadius: styles.borderRadius,
            border: `1px solid ${styles.borderColor}`
          }}>
            <h2 style={{
              color: styles.secondaryColor,
              marginBottom: styles.spacing,
              fontSize: `calc(${styles.fontSize} * 1.25)`
            }}>
              Theme Settings
            </h2>
            
            <div style={{ marginBottom: styles.spacing }}>
              <label style={{
                display: 'block',
                marginBottom: `calc(${styles.spacing} * 0.5)`,
                fontWeight: 'bold',
                fontSize: styles.fontSize
              }}>
                Theme Mode:
              </label>
              <div style={{ display: 'flex', gap: `calc(${styles.spacing} * 0.5)` }}>
                {(['light', 'dark', 'auto'] as Theme[]).map(theme => (
                  <button
                    key={theme}
                    onClick={() => themeStore.setTheme(theme)}
                    style={{
                      background: themeStore.theme === theme ? styles.primaryColor : styles.surfaceColor,
                      color: themeStore.theme === theme ? 'white' : styles.textColor,
                      border: `1px solid ${styles.borderColor}`,
                      padding: `calc(${styles.spacing} * 0.5) ${styles.spacing}`,
                      borderRadius: styles.borderRadius,
                      cursor: 'pointer',
                      fontSize: styles.fontSize,
                      textTransform: 'capitalize',
                      transition: styles.transition
                    }}
                  >
                    {theme}
                  </button>
                ))}
              </div>
            </div>
            
            <div style={{ marginBottom: styles.spacing }}>
              <label style={{
                display: 'block',
                marginBottom: `calc(${styles.spacing} * 0.5)`,
                fontWeight: 'bold',
                fontSize: styles.fontSize
              }}>
                Font Size:
              </label>
              <div style={{ display: 'flex', gap: `calc(${styles.spacing} * 0.5)` }}>
                {(['small', 'medium', 'large'] as const).map(size => (
                  <button
                    key={size}
                    onClick={() => themeStore.setFontSize(size)}
                    style={{
                      background: themeStore.fontSize === size ? styles.secondaryColor : styles.surfaceColor,
                      color: themeStore.fontSize === size ? 'white' : styles.textColor,
                      border: `1px solid ${styles.borderColor}`,
                      padding: `calc(${styles.spacing} * 0.5) ${styles.spacing}`,
                      borderRadius: styles.borderRadius,
                      cursor: 'pointer',
                      fontSize: styles.fontSize,
                      textTransform: 'capitalize',
                      transition: styles.transition
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
            
            <div style={{ marginBottom: styles.spacing }}>
              <label style={{
                display: 'block',
                marginBottom: `calc(${styles.spacing} * 0.5)`,
                fontWeight: 'bold',
                fontSize: styles.fontSize
              }}>
                Color Scheme:
              </label>
              <div style={{ display: 'flex', gap: `calc(${styles.spacing} * 0.5)` }}>
                {(['default', 'blue', 'green', 'purple'] as const).map(scheme => (
                  <button
                    key={scheme}
                    onClick={() => themeStore.setColorScheme(scheme)}
                    style={{
                      background: themeStore.colorScheme === scheme ? styles.accentColor : styles.surfaceColor,
                      color: themeStore.colorScheme === scheme ? 'white' : styles.textColor,
                      border: `1px solid ${styles.borderColor}`,
                      padding: `calc(${styles.spacing} * 0.5) ${styles.spacing}`,
                      borderRadius: styles.borderRadius,
                      cursor: 'pointer',
                      fontSize: styles.fontSize,
                      textTransform: 'capitalize',
                      transition: styles.transition
                    }}
                  >
                    {scheme}
                  </button>
                ))}
              </div>
            </div>
            
            <div style={{ marginBottom: styles.spacing }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: `calc(${styles.spacing} * 0.5)`,
                fontSize: styles.fontSize
              }}>
                <input
                  type="checkbox"
                  checked={themeStore.animations}
                  onChange={themeStore.toggleAnimations}
                  style={{ transform: 'scale(1.2)' }}
                />
                Enable Animations
              </label>
            </div>
            
            <div style={{ marginBottom: styles.spacing }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: `calc(${styles.spacing} * 0.5)`,
                fontSize: styles.fontSize
              }}>
                <input
                  type="checkbox"
                  checked={themeStore.compactMode}
                  onChange={themeStore.toggleCompactMode}
                  style={{ transform: 'scale(1.2)' }}
                />
                Compact Mode
              </label>
            </div>
            
            <button
              onClick={themeStore.resetToDefaults}
              style={{
                background: styles.accentColor,
                color: 'white',
                border: 'none',
                padding: `calc(${styles.spacing} * 0.5) ${styles.spacing}`,
                borderRadius: styles.borderRadius,
                cursor: 'pointer',
                fontSize: styles.fontSize,
                transition: styles.transition
              }}
            >
              Reset to Defaults
            </button>
          </div>
          
          {/* Preview Content */}
          <div style={{
            backgroundColor: styles.backgroundColor,
            padding: styles.spacing,
            borderRadius: styles.borderRadius,
            border: `1px solid ${styles.borderColor}`
          }}>
            <h2 style={{
              color: styles.secondaryColor,
              marginBottom: styles.spacing,
              fontSize: `calc(${styles.fontSize} * 1.25)`
            }}>
              Preview
            </h2>
            
            <div style={{
              backgroundColor: styles.surfaceColor,
              padding: styles.spacing,
              borderRadius: styles.borderRadius,
              marginBottom: styles.spacing,
              border: `1px solid ${styles.borderColor}`
            }}>
              <h3 style={{
                color: styles.primaryColor,
                marginBottom: `calc(${styles.spacing} * 0.5)`,
                fontSize: `calc(${styles.fontSize} * 1.1)`
              }}>
                Sample Card
              </h3>
              <p style={{
                color: styles.textSecondaryColor,
                marginBottom: styles.spacing,
                fontSize: styles.fontSize,
                lineHeight: 1.5
              }}>
                This is a preview of how your content will look with the current theme settings.
                The colors, spacing, and typography will adapt based on your preferences.
              </p>
              <button
                style={{
                  background: styles.primaryColor,
                  color: 'white',
                  border: 'none',
                  padding: `calc(${styles.spacing} * 0.5) ${styles.spacing}`,
                  borderRadius: styles.borderRadius,
                  cursor: 'pointer',
                  fontSize: styles.fontSize,
                  transition: styles.transition
                }}
              >
                Sample Button
              </button>
            </div>
            
            <div style={{
              backgroundColor: styles.surfaceColor,
              padding: styles.spacing,
              borderRadius: styles.borderRadius,
              border: `1px solid ${styles.borderColor}`
            }}>
              <h3 style={{
                color: styles.secondaryColor,
                marginBottom: `calc(${styles.spacing} * 0.5)`,
                fontSize: `calc(${styles.fontSize} * 1.1)`
              }}>
                Current Settings
              </h3>
              <div style={{ fontSize: styles.fontSize, color: styles.textSecondaryColor }}>
                <p>Theme: {themeStore.theme} ({themeStore.actualTheme})</p>
                <p>Font Size: {themeStore.fontSize}</p>
                <p>Color Scheme: {themeStore.colorScheme}</p>
                <p>Animations: {themeStore.animations ? 'Enabled' : 'Disabled'}</p>
                <p>Compact Mode: {themeStore.compactMode ? 'Enabled' : 'Disabled'}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div style={{
          textAlign: 'center',
          marginTop: `calc(${styles.spacing} * 2)`,
          paddingTop: styles.spacing,
          borderTop: `1px solid ${styles.borderColor}`,
          color: styles.textSecondaryColor,
          fontSize: styles.fontSize
        }}>
          <p>Settings are automatically saved to localStorage and will persist across sessions.</p>
        </div>
      </div>
    </div>
  );
};

render(() => <ThemeToggle />, document.getElementById('root') as HTMLElement);
