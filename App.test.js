describe('Example Test', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  it('should show the home screen', async () => {
    await expect(element(by.text('Welcome'))).toBeVisible();
  });
});
