const appJson = require('./app.json');

const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

if (!googleMapsApiKey || googleMapsApiKey === 'YOUR_GOOGLE_MAPS_API_KEY_HERE') {
  throw new Error(
    'Missing or invalid EXPO_PUBLIC_GOOGLE_MAPS_API_KEY.\n' +
    'Set this value in your local .env file or in your EAS build profile.\n' +
    'Example: EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIza...'
  );
}

module.exports = {
  expo: {
    ...appJson.expo,
    android: {
      ...appJson.expo.android,
      config: {
        ...appJson.expo.android?.config,
        googleMaps: {
          ...appJson.expo.android?.config?.googleMaps,
          apiKey: googleMapsApiKey,
        },
      },
    },
  },
};
