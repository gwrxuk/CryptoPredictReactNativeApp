const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver.extraNodeModules = {
  crypto: require.resolve('crypto-browserify'),
  stream: require.resolve('stream-browserify'),
  events: require.resolve('events'),
};

// Use Fetch-based shim instead of Node http (micro-ftch is a dep of @polymarket/clob-client)
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'micro-ftch') {
    return {
      filePath: path.resolve(__dirname, 'shims/micro-ftch.js'),
      type: 'sourceFile',
    };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
