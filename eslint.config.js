// ESLint 9 flat config. The style rules are ported one-for-one from @jitsi/eslint-config 6.0.4
// (Apache-2.0, `typescript.js`), which this project used before and which only runs on ESLint 8:
// typescript-eslint replaces @typescript-eslint/*, eslint-plugin-import-x replaces
// eslint-plugin-import and eslint-plugin-perfectionist replaces eslint-plugin-typescript-sort-keys.
const js = require('@eslint/js');
const stylistic = require('@stylistic/eslint-plugin');
const importX = require('eslint-plugin-import-x');
const perfectionist = require('eslint-plugin-perfectionist');
const react = require('eslint-plugin-react');
const globals = require('globals');
const tseslint = require('typescript-eslint');

// Same order as typescript-sort-keys (ascending, case-sensitive, not natural): it compares
// character codes, so the alphabet is printable ASCII in code-point order (`endBy` < `end_date_time`).
const sortOptions = {
    alphabet: Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join(''),
    ignoreCase: false,
    order: 'asc',
    type: 'custom'
};

module.exports = tseslint.config(
    {
        ignores: [
            'lib/**',
            'dist/**',
            'node_modules/**',
            '**/*.d.ts',
            'src/__tests__/**',
            '*.config.js'
        ]
    },
    {
        files: [ 'src/**/*.{ts,tsx}' ],
        extends: [
            js.configs.recommended,
            ...tseslint.configs.recommended,
            stylistic.configs.recommended
        ],
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.commonjs,
                ...globals.es2015,
                ...globals.jasmine,
                __filename: false
            },
            parserOptions: {
                projectService: true,
                tsconfigRootDir: __dirname
            }
        },
        plugins: {
            'import-x': importX,
            perfectionist
        },
        rules: {
            // Core rules replaced by their TypeScript / stylistic versions.
            // array-bracket-spacing / object-curly-spacing ('always') are deprecated in @stylistic in
            // favour of list-style, configured to the same style: spaces inside [ ] and { } on one line.
            '@stylistic/list-style': [ 'error', {
                overrides: {
                    '[]': { singleLine: { spacing: 'always' } },
                    '{}': { singleLine: { spacing: 'always' } }
                }
            } ],
            '@stylistic/arrow-parens': [ 'error', 'as-needed' ],
            'brace-style': 0,
            '@stylistic/brace-style': [ 'error', '1tbs' ],
            'comma-dangle': 0,
            '@stylistic/comma-dangle': [ 'error', 'only-multiline' ],
            'dot-notation': 0,
            '@typescript-eslint/dot-notation': 2,
            'keyword-spacing': 0,
            '@stylistic/keyword-spacing': 2,
            'no-array-constructor': 0,
            '@typescript-eslint/no-array-constructor': 2,
            'no-dupe-class-members': 0,
            '@typescript-eslint/no-dupe-class-members': 2,
            'no-empty-function': 0,
            '@typescript-eslint/no-empty-function': 2,
            'no-extra-semi': 0,
            '@stylistic/no-extra-semi': 2,
            'no-implied-eval': 0,
            '@typescript-eslint/no-implied-eval': 2,
            'no-invalid-this': 0,
            '@typescript-eslint/no-invalid-this': 2,
            'no-loop-func': 0,
            '@typescript-eslint/no-loop-func': 2,
            'no-redeclare': 0,
            '@typescript-eslint/no-redeclare': 2,
            'no-shadow': 0,
            '@typescript-eslint/no-shadow': 2,
            'no-throw-literal': 0,
            '@typescript-eslint/only-throw-error': 2,
            'no-unused-expressions': 0,
            '@typescript-eslint/no-unused-expressions': [ 'error', {
                allowShortCircuit: true,
                allowTernary: true
            } ],
            'no-unused-vars': 0,
            '@typescript-eslint/no-unused-vars': [ 'error', {
                argsIgnorePattern: '^_',
                caughtErrors: 'none',
                caughtErrorsIgnorePattern: '^_',
                destructuredArrayIgnorePattern: '^_',
                ignoreRestSiblings: true,
                varsIgnorePattern: '^_'
            } ],
            'no-use-before-define': 0,
            '@typescript-eslint/no-use-before-define': [ 'error', { functions: false } ],
            'no-useless-constructor': 0,
            '@typescript-eslint/no-useless-constructor': 2,
            'object-curly-spacing': 0,
            'padding-line-between-statements': 0,
            '@stylistic/padding-line-between-statements': [
                'error',
                { blankLine: 'always', next: '*', prev: [ 'const', 'let', 'var' ] },
                { blankLine: 'any', next: [ 'const', 'let', 'var' ], prev: [ 'const', 'let', 'var' ] },
                { blankLine: 'always', next: 'return', prev: '*' }
            ],
            'quotes': 0,
            '@stylistic/quotes': [ 'error', 'single' ],
            'semi': 0,
            '@stylistic/semi': [ 'error', 'always' ],
            'space-before-blocks': 0,
            '@stylistic/space-before-blocks': 2,
            'space-before-function-paren': 0,
            '@stylistic/space-before-function-paren': [ 'error', {
                anonymous: 'never',
                asyncArrow: 'always',
                named: 'never'
            } ],
            'space-infix-ops': 0,
            '@stylistic/space-infix-ops': 2,
            'no-undef': 0,
            'no-prototype-builtins': 0,

            // TypeScript rules.
            '@typescript-eslint/ban-ts-comment': 0,
            '@stylistic/member-delimiter-style': [ 'error', {
                multiline: { delimiter: 'semi', requireLast: true },
                singleline: { delimiter: 'semi', requireLast: true }
            } ],
            '@typescript-eslint/method-signature-style': 2,
            '@typescript-eslint/no-confusing-non-null-assertion': 2,
            '@typescript-eslint/no-duplicate-enum-values': 2,
            '@typescript-eslint/no-explicit-any': 0,
            '@typescript-eslint/no-unnecessary-type-constraint': 2,
            '@typescript-eslint/prefer-as-const': 1,
            '@typescript-eslint/prefer-enum-initializers': 1,
            '@typescript-eslint/prefer-optional-chain': 1,

            // The upstream rule requires interface names to start with `I`. It stays off here, as it was
            // before this change: LoginType, MeetHourClientConfig, ... are published names, and renaming
            // them would break every user.
            '@typescript-eslint/naming-convention': 0,
            '@typescript-eslint/no-empty-object-type': 0,
            '@stylistic/type-annotation-spacing': [ 'error', {
                after: true,
                before: true,
                overrides: { colon: { after: true, before: false } }
            } ],

            // typescript-sort-keys/interface and /string-enum.
            'perfectionist/sort-interfaces': [ 'error', sortOptions ],
            'perfectionist/sort-enums': [ 'error', sortOptions ],

            '@stylistic/indent': [ 'error', 4, {
                CallExpression: { arguments: 'off' },
                FunctionDeclaration: { body: 1, parameters: 2 },
                FunctionExpression: { parameters: 2 },
                MemberExpression: 'off',
                SwitchCase: 0
            } ],
            '@stylistic/jsx-equals-spacing': [ 'error', 'always' ],
            '@stylistic/jsx-closing-bracket-location': [ 'error', 'after-props' ],
            '@stylistic/jsx-quotes': [ 'error', 'prefer-single' ],
            '@stylistic/jsx-indent-props': 0,
            '@stylistic/jsx-curly-spacing': [ 'error', 'always', { spacing: { objectLiterals: 'never' } } ],
            '@stylistic/quote-props': 0,
            '@stylistic/indent-binary-ops': 0,
            '@stylistic/no-multiple-empty-lines': [ 'error', { max: 2, maxBOF: 1, maxEOF: 1 } ],
            '@stylistic/padded-blocks': 0,
            '@stylistic/multiline-ternary': 0,
            '@stylistic/jsx-wrap-multilines': 0,
            '@stylistic/jsx-curly-brace-presence': 0,
            '@stylistic/jsx-curly-newline': 0,
            '@stylistic/jsx-function-call-newline': 0,
            '@stylistic/jsx-one-expression-per-line': 0,
            '@stylistic/jsx-tag-spacing': 0,
            '@stylistic/jsx-closing-tag-location': 0,
            '@stylistic/type-generic-spacing': 0,

            // Import order.
            'sort-imports': [ 'error', { ignoreDeclarationSort: true } ],
            'import-x/no-duplicates': 2,
            'import-x/order': [ 'error', {
                alphabetize: { order: 'asc' },
                groups: [ [ 'builtin', 'external' ], 'parent', 'sibling', 'index' ],
                'newlines-between': 'always'
            } ],
            'no-duplicate-imports': [ 'error' ]
        }
    },
    {
        // React component code.
        files: [ 'src/**/*.tsx' ],
        extends: [
            react.configs.flat.recommended,
            react.configs.flat['jsx-runtime']
        ],
        settings: {
            react: { version: 'detect' }
        },
        rules: {
            // Props are typed with TypeScript interfaces.
            'react/prop-types': 0,
            'react/jsx-indent-props': 0
        }
    }
);
