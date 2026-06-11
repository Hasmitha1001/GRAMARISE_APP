module.exports = function(api) {
  api.cache(true);

  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
    ],
    plugins: [
      require('react-native-css-interop/dist/babel-plugin').default,
      // Convert dynamic import() → require() so Hermes can compile the bundle.
      // @supabase uses import() for OpenTelemetry which Hermes cannot parse.
      '@babel/plugin-transform-dynamic-import',
    ],
  };
};