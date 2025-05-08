const { getDefaultConfig } = require("expo/metro-config");

/**@type{import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Fix for Supabase
config.resolver.unstable_conditionNames = ["browser"];
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
