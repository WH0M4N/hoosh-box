import { createTheme } from "@mui/material/styles";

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
      main: "#398568",
    },

    warning: {
      main: "#C18A35",
    },

    error: {
      main: "#C45B55",
    },

    info: {
      main: "#5686A0",
    },
  },

  typography: {
    fontFamily: '"Estedad Variable", sans-serif',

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

  shape: {
    borderRadius: 10,
  },
});

export default theme;
