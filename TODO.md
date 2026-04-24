# OTA Updates Implementation Plan - Progress Tracker


- [ ] 1. Update app.json configuration
- [ ] 2. Implement OTA update manager in app/_layout.tsx (check/download/apply)
- [3] 3. Fix navigation error (router.isReady check + delay auth redirect)
- [ ] 4. Add forced update modal + font/splash handling
- [ ] 5. Test OTA flow + cleanup

## Testing

- [ ] Run `expo start --dev-client` 
- [ ] Simulate update with `eas update`
- [ ] Test forced update (change runtimeVersion)
- [ ] Verify no nav/font errors

## Production

- [ ] `eas update:configure`
- [ ] Publish to channel "production"

Updated when steps complete.

