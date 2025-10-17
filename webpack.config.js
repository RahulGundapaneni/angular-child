const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = {
  ...withModuleFederationPlugin({
    name: 'angularChild',
    filename: 'remoteEntry.js',
    library: {
      type: 'module',
    },

    exposes: {
      './AngularChild': './src/mfe-entry.ts',
    },

    shared: {
      ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
    },
  }),
  output: {
    scriptType: 'module',
    publicPath: 'auto',
  },
  experiments: {
    outputModule: true,
  },
};
