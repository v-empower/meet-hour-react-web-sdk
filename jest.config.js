const config = {
    testRegex: '(/__tests__/.*|(\\.|/)(test|spec))\\.(jsx?|tsx?)$',
    moduleFileExtensions: [ 'ts', 'tsx', 'js', 'jsx', 'json', 'node' ],
    rootDir: '.',
    transform: {
        '^.+\\.(ts|tsx)$': [ 'ts-jest', { diagnostics: true } ]
    },
    moduleNameMapper: {
        '^axios$': require.resolve('axios')
    },
    testEnvironment: 'jsdom',
    testEnvironmentOptions: {
        resources: 'usable'
    },
    testTimeout: 20000
};

module.exports = config;
