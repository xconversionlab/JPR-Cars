const serverUrl = process.env.CAPACITOR_SERVER_URL?.trim();

const config = {
  appId: "com.xconversionlab.jprcars",
  appName: "JPR Cars",
  webDir: "dist/client",
  android: {
    allowMixedContent: false,
    backgroundColor: "#090a0c",
    webContentsDebuggingEnabled: false,
  },
  ...(serverUrl
    ? {
        server: {
          url: serverUrl,
          androidScheme: "https",
          cleartext: false,
        },
      }
    : {
        server: {
          androidScheme: "https",
        },
      }),
};

export default config;
