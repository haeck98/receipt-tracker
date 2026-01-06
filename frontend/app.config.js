module.exports = ({ config }) => {
  const variant = process.env.APP_VARIANT ?? "prod";

  // prod backend: same for all platforms
  const prodHost = "https://api.myapp.com";

  // dev backend per platform
  const devHosts = {
    ios: "http://192.168.1.42:3000",
    android: "http://10.0.2.2:3000", // Android emulator
    web: "http://localhost:3000",
  };

  config.extra = {
    variant,
    devHosts,
    prodHost,
  }

  return config
};

