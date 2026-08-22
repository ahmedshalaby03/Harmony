module.exports = function configureResponsiveBrowsers(config) {
  const path = require('node:path');
  const widths = [320, 360, 375, 390, 430, 768, 1024, 1440];
  const customLaunchers = Object.fromEntries(
    widths.map((width) => [
      `ChromeHeadless${width}`,
      {
        base: 'ChromeHeadless',
        flags: [
          `--window-size=${width},1000`,
          '--force-device-scale-factor=1',
          '--disable-gpu',
          '--disable-dev-shm-usage',
        ],
      },
    ]),
  );

  config.set({
    basePath: '',
    frameworks: ['jasmine'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage'),
    ],
    jasmineHtmlReporter: { suppressAll: true },
    coverageReporter: {
      dir: path.join(__dirname, 'coverage', 'harmony-dental'),
      subdir: '.',
      reporters: [{ type: 'html' }, { type: 'text-summary' }],
    },
    reporters: ['progress', 'kjhtml'],
    browsers: widths.map((width) => `ChromeHeadless${width}`),
    customLaunchers,
    restartOnFileChange: true,
  });
};
