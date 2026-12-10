import { createTheme } from '@mui/material/styles'

// Colors sampled directly from public/logo-oficial.png (the official crest).
// See docs/adr/0005-brand-assets-are-source-of-truth-for-visual-identity.md.
// The site is printed in these three "inks" on paper; violet only appears where
// pink and blue overlap (mix-blend multiply), never as a fourth brand color.
export const brand = {
  blue: '#489CCC',
  pink: '#E42478',
  ink: '#242424',
}

export const paper = '#F3EEE4'

const display = 'var(--font-archivo), "Helvetica Neue", Arial, sans-serif'

export const theme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: paper,
      paper,
    },
    primary: {
      main: brand.pink,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: brand.blue,
      contrastText: brand.ink,
    },
    text: {
      primary: brand.ink,
      secondary: '#544D45',
    },
    divider: brand.ink,
    error: {
      main: '#B3123F',
    },
  },
  shape: {
    borderRadius: 2,
  },
  typography: {
    fontFamily: display,
    button: {
      fontFamily: display,
      fontVariationSettings: '"wdth" 75',
      textTransform: 'uppercase',
      fontWeight: 800,
      letterSpacing: '0.02em',
    },
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 2,
          minHeight: 50,
          paddingInline: 22,
          // White on crest pink is 4.4:1, so labels stay large-text bold (>= 18.7px).
          fontSize: '1.2rem',
        },
        // Second-ink plate: a blue impression printed slightly out of register
        // behind the pink one. Hover pushes the plates further apart.
        contained: {
          boxShadow: `4px 4px 0 ${brand.blue}`,
          transition: 'box-shadow 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          '&:hover': {
            background: brand.pink,
            boxShadow: `7px 6px 0 ${brand.blue}`,
          },
          '&.Mui-disabled': {
            background: '#D9D2C6',
            color: '#6B645B',
            boxShadow: 'none',
          },
        },
        outlined: {
          borderWidth: 2,
          borderColor: brand.ink,
          color: brand.ink,
          '&:hover': {
            borderWidth: 2,
            background: 'rgba(72, 156, 204, 0.18)',
          },
        },
        text: {
          color: brand.ink,
          textDecoration: 'underline',
          textUnderlineOffset: '0.25em',
          textDecorationThickness: 2,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 2,
          background: '#FBF8F2',
          '& .MuiOutlinedInput-notchedOutline': {
            borderWidth: 2,
            borderColor: brand.ink,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: brand.ink,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: brand.pink,
            borderWidth: 2,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: '#544D45',
          '&.Mui-focused': { color: brand.ink },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 2,
          fontWeight: 700,
        },
      },
    },
    MuiPaginationItem: {
      styleOverrides: {
        root: {
          borderRadius: 2,
          fontWeight: 800,
          border: `2px solid transparent`,
          '&.Mui-selected': {
            background: brand.ink,
            color: paper,
          },
          '&.Mui-selected:hover': {
            background: brand.ink,
          },
          '&:hover': {
            borderColor: brand.ink,
            background: 'transparent',
          },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          border: `2px solid ${brand.ink}`,
          borderRadius: 2,
          boxShadow: `4px 4px 0 ${brand.blue}`,
        },
      },
    },
  },
})
