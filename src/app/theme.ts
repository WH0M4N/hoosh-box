import { createTheme } from "@mui/material/styles";

const appFont = '"Estedad Variable", sans-serif';

const theme = createTheme({
  direction: "rtl",

  palette: {
    mode: "light",

    primary: {
      main: "#174F4A",
      light: "#287C70",
      dark: "#103B37",
      contrastText: "#FFFFFF",
    },

    secondary: {
      main: "#D5A44C",
      light: "#E6C47F",
      dark: "#B48635",
      contrastText: "#263633",
    },

    background: {
      default: "#F5F5F0",
      paper: "#FFFFFF",
    },

    grey: {
      50: "#F8F9F8",
      100: "#EDEFEF",
      200: "#DDE2E0",
      300: "#C5CECA",
      400: "#AAB5B0",
      500: "#899690",
    },

    text: {
      primary: "#263633",
      secondary: "#71807C",
      disabled: "#AAB3AF",
    },

    divider: "#E6EAE6",

    success: {
      main: "#218568",
      light: "#DDF3E9",
      dark: "#17684F",
      contrastText: "#FFFFFF",
    },

    warning: {
      main: "#C58A21",
      light: "#FFF0D1",
      dark: "#94620F",
      contrastText: "#FFFFFF",
    },

    error: {
      main: "#C45B55",
      light: "#FCE8E6",
      dark: "#963F3A",
      contrastText: "#FFFFFF",
    },

    info: {
      main: "#5686A0",
      light: "#E4F0F5",
      dark: "#365F75",
      contrastText: "#FFFFFF",
    },
  },

  typography: {
    fontFamily: appFont,

    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },

    button: {
      fontWeight: 600,
      textTransform: "none",
    },
  },

  components: {
    MuiButtonBase: { styleOverrides: { root: { fontFamily: appFont } } },
    MuiInputBase: { styleOverrides: { root: { fontFamily: appFont } } },
  },

  shape: {
    borderRadius: 10,
  },
});

export default theme;
