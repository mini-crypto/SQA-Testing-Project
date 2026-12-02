# Restful-booker Platform – Playwright Automation Framework

UI test automation for **https://automationintesting.online/** (Restful-booker platform) using the Page Object Model.

- **Tool:** [Playwright Test](https://playwright.dev/) with TypeScript (Chromium)
- **Test cases:** 25 – 10 Positive, 10 Negative, 5 Boundary Value Analysis (BVA)
- **Excel file:** `test-cases/Test_Cases.xlsx` (Phase 1 test cases + Phase 2 execution results)

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 18 or newer (`node -v`) |
| npm | comes with Node.js |
| Python 3 + `openpyxl` | only for the step that writes results into the Excel file |
| Internet access | the tests run against the live demo site |

## Setup

```bash
npm install                      # installs Playwright Test, TypeScript, Node types
npx playwright install chromium  # downloads the Chromium browser
pip install openpyxl             # only needed for `npm run update-excel`
```

## How to run

```bash
npm test                  # run all 25 tests (headless)
npm run test:headed       # watch the browser while tests run
npm run test:positive     # only @positive tests
npm run test:negative     # only @negative tests
npm run test:bva          # only @bva tests
npx playwright test tests/contact.spec.ts      # a single spec file
npx playwright test -g "TC_04_Contact_ValidSubmit"   # a single test by ID
npm run report            # open the HTML report (reports/html)
npm run typecheck         # TypeScript check
```

### Write the results into the Excel file

After `npm test`, run:

```bash
npm run update-excel      # or: python utils/update_excel.py
```

This reads `reports/results.json` and fills **Actual Result**, **Status** (Pass/Fail) and **Remarks** in `test-cases/Test_Cases.xlsx`, matching tests to rows by Test Case ID. A safety copy (`Test_Cases.bak.xlsx`) is saved first. Failed tests get the error message in *Actual Result*; the screenshot, video and trace of a failed test are in `reports/artifacts`.

Settings can be overridden with environment variables: `BASE_URL`, `ADMIN_USER`, `ADMIN_PASSWORD`.

## Project folder structure

```
restful-booker-playwright/
├── config/            Environment settings (base URL, admin credentials) – env.config.ts
├── fixtures/          Custom Playwright fixtures that create page objects and a logged-in admin
├── pages/             Page Object Model – locators + page actions, one class per page
│   ├── BasePage.ts        shared helpers (open, expectText)
│   ├── HomePage.ts        navigation bar, room list
│   ├── ContactPage.ts     contact form
│   ├── BookingPage.ts     room reservation / guest form
│   ├── AdminLoginPage.ts  admin login form
│   └── AdminPage.ts       admin menu and room management
├── tests/             Test scripts only (no locators): home, contact, boundary, booking, admin
├── test-data/         JSON test data (contact, booking, admin) – kept apart from the scripts
├── utils/             Reusable helpers (helpers.ts) and update_excel.py (results -> Excel)
├── test-cases/        Test_Cases.xlsx – manual test cases and execution results
├── reports/           Generated output: html/ report, results.json, artifacts/ (screenshots, traces)
├── playwright.config.ts   Runner config: reporters, retries, timeouts, browser
├── tsconfig.json
└── package.json
```

## Test case overview

| Type | IDs | Covers |
|---|---|---|
| Positive (10) | TC_01 – TC_10 | home page, rooms, navigation, contact form, booking, admin login/logout, create room, messages |
| Negative (10) | TC_11 – TC_20 | empty/invalid contact form, wrong admin credentials, empty/invalid booking, room without name |
| BVA (5) | TC_21 – TC_25 | contact Phone (10/11 chars), Subject (4 chars), Message (19/20 chars) |

Test titles start with the Test Case ID, which is how automation results are linked to the Excel rows.

## Notes

- The demo site is shared and resets periodically, so booking tests use random future dates to avoid clashes.
- Tests are independent and run in parallel (3 workers); failed tests are retried once.
- If the site's UI or validation wording changes, only the page objects in `pages/` (and expected texts in `tests/`) need updating.
