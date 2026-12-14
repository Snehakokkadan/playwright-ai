#!/bin/sh

set -e

trap 'printf "\nERROR: Setup failed. See output above.\n" >&2' 0

printf '%s\n' \
  '==========================================' \
  ' Environment Setup - Playwright + opencart' \
  '=========================================='

printf '\n[1/7] Installing test data, env vars, date/time handling...\n'
npm install dotenv @faker-js/faker luxon

printf '\n[2/7] Installing API / data validation...\n'
npm install ajv csv-parse xlsx

printf '\n[3/7] Installing accessibility testing (WCAG)...\n'
npm install @axe-core/playwright

printf '\n[4/7] Installing Allure reporting...\n'
npm install allure-playwright

printf '\n[5/7] Installing Node.js TypeScript type definitions...\n'
npm install -D @types/node

printf '\n[6/7] Installing Playwright browser binaries...\n'
npx playwright install

printf '\n[7/7] Installing MySQL DB validation / DML...\n'
npm install mysql2

trap - 0
printf '\n%s\n' \
  '==========================================' \
  ' Environment setup completed successfully!' \
  '=========================================='
