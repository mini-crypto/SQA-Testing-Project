# SQA-Testing-Project
Software Quality Assurance | Manual Testing + Playwright Automation
# Restful-booker Platform – Playwright Automation Framework

Testing Project (2 Phases): manual test case design and Playwright automation for
**https://automationintesting.online/** (Restful-booker platform), built with the Page Object Model.

## 1. Tool used

| Item | Details |
|---|---|
| Automation tool | [Playwright Test](https://playwright.dev/) |
| Language | TypeScript |
| Browser | Chromium |
| Design pattern | Page Object Model (POM) with custom fixtures |
| Reports | Playwright HTML report + JSON results |
| Test case document | `test-cases/Test_Cases.xlsx` |

## 2. Test cases summary

25 test cases in total: **10 Positive, 10 Negative, 5 Boundary Value Analysis (BVA)**.
All 25 are automated and were executed.

**Execution result: 25 Passed, 0 Failed.**

| # | Test Case ID | Type | Result |
|---|---|---|---|
| 1 | TC_01_Home_PageLoad | Positive | Pass |
| 2 | TC_02_Home_RoomsDisplayed | Positive | Pass |
| 3 | TC_03_Nav_ContactLink | Positive | Pass |
| 4 | TC_04_Contact_ValidSubmit | Positive | Pass |
| 5 | TC_05_Booking_OpenRoomReservation | Positive | Pass |
| 6 | TC_06_Booking_ValidReservation | Positive | Pass |
| 7 | TC_07_Admin_ValidLogin | Positive | Pass |
| 8 | TC_08_Admin_Logout | Positive | Pass |
| 9 | TC_09_Admin_CreateRoom_Valid | Positive | Pass |
| 10 | TC_10_Admin_NavigateToMessages | Positive | Pass |
| 11 | TC_11_Contact_AllFieldsEmpty | Negative | Pass |
| 12 | TC_12_Contact_InvalidEmail | Negative | Pass |
| 13 | TC_13_Contact_EmptyName | Negative | Pass |
| 14 | TC_14_Contact_EmptyMessage | Negative | Pass |
| 15 | TC_15_Admin_InvalidPassword | Negative | Pass |
| 16 | TC_16_Admin_EmptyCredentials | Negative | Pass |
| 17 | TC_17_Admin_InvalidUsername | Negative | Pass |
| 18 | TC_18_Booking_EmptyGuestDetails | Negative | Pass |
| 19 | TC_19_Booking_InvalidEmail | Negative | Pass |
| 20 | TC_20_Admin_CreateRoom_EmptyName | Negative | Pass |
| 21 | TC_21_BVA_ContactPhone_10Chars | BVA | Pass |
| 22 | TC_22_BVA_ContactPhone_11Chars | BVA | Pass |
| 23 | TC_23_BVA_ContactSubject_4Chars | BVA | Pass |
| 24 | TC_24_BVA_ContactMessage_19Chars | BVA | Pass |
| 25 | TC_25_BVA_ContactMessage_20Chars | BVA | Pass |

**BVA limits tested** (from the contact form's own validation): Phone 11–21 characters, Subject 5–100 characters, Message 20–2000 characters.

## 3. Prerequisites

- **Node.js 18 or newer** (check with `node -v`)
- **npm** (comes with Node.js)
- **Python 3** with `openpyxl` (only needed to write results into the Excel file)
- Internet access (tests run against the live demo site)

## 4. Setup

```bash
npm install                      # installs Playwright Test, TypeScript and Node types
npx playwright install chromium  # downloads the Chromium browser
pip3 install openpyxl            # only for the Excel update step
```

## 5. How to run the scripts

```bash
npm test                  # run all 25 tests (headless)
npm run test:headed       # run with a visible browser
npm run test:positive     # only positive tests
npm run test:negative     # only negative tests
npm run test:bva          # only BVA tests
npx playwright test tests/contact.spec.ts            # one spec file
npx playwright test -g "TC_04_Contact_ValidSubmit"   # one test by ID
npm run report            # open the HTML report (press Ctrl+C to close it)
npm run typecheck         # TypeScript check
```

### Update the Excel file with the results

After `npm test`, run this in a terminal (the report must be closed first):

```bash
npm run update-excel      # or: python3 utils/update_excel.py
```

It reads `reports/results.json` and fills **Actual Result**, **Status** (Pass/Fail) and **Remarks** in `test-cases/Test_Cases.xlsx`. Tests are matched to Excel rows by Test Case ID. A backup copy (`Test_Cases.bak.xlsx`) is saved before changes.

Settings can be overridden with environment variables: `BASE_URL`, `ADMIN_USER`, `ADMIN_PASSWORD`.

## 6. Project folder structure

```
restful-booker-playwright/
├── config/              Environment settings (base URL, admin credentials)
│   └── env.config.ts
├── fixtures/            Custom Playwright fixtures: page objects and a logged-in admin
│   └── pages.fixture.ts
├── pages/               Page Object Model – locators and page actions, one class per page
│   ├── BasePage.ts          shared helpers
│   ├── HomePage.ts          navigation bar, room list
│   ├── ContactPage.ts       contact form
│   ├── BookingPage.ts       room reservation and guest form
│   ├── AdminLoginPage.ts    admin login form
│   └── AdminPage.ts         admin menu and room management
├── tests/               Test scripts only (no locators)
│   ├── home.spec.ts         home page and navigation
│   ├── contact.spec.ts      contact form (positive and negative)
│   ├── boundary.spec.ts     Boundary Value Analysis
│   ├── booking.spec.ts      room booking
│   └── admin.spec.ts        admin login and room management
├── test-data/           JSON test data, kept separate from the scripts
│   ├── contact.json
│   ├── booking.json
│   └── admin.json
├── utils/               Reusable helpers and the Excel updater
│   ├── helpers.ts           random data, dates, text of exact length
│   └── update_excel.py      writes test results into the Excel file
├── test-cases/          Test_Cases.xlsx – test cases and execution results
├── reports/             Generated output
│   ├── html/                HTML report
│   ├── results.json         machine-readable results
│   └── artifacts/           screenshots, videos and traces of failed tests
├── playwright.config.ts Runner settings: browser, timeouts, retries, reporters
├── tsconfig.json        TypeScript settings
├── package.json         dependencies and npm scripts
└── README.md
```

### Purpose of the main folders

| Folder | Purpose |
|---|---|
| `tests/` | The test scenarios and assertions. They call page-object methods and never contain locators. |
| `pages/` | Page Object Model. Every locator and page action lives here, so a UI change is fixed in one place. |
| `fixtures/` | Gives each test ready-made page objects, plus a pre-logged-in admin for admin tests. |
| `test-data/` | Input values (valid and invalid data, boundary values) in JSON files. |
| `utils/` | Shared helper functions and the script that updates the Excel file. |
| `config/` | Base URL and credentials, changeable through environment variables. |
| `reports/` | Output of each run: HTML report, JSON results, screenshots and traces. |
| `test-cases/` | The Excel file with the manual test cases and execution results. |

## 7. Notes

- The demo site is shared and resets regularly, so booking tests use random future dates to avoid clashes.
- Tests are independent and run in parallel (3 workers). A failed test is retried once.
- The hero "Book now" button on the home page only scrolls the page; the booking tests use the "Book now" link on a room card, which opens `/reservation/<id>`.
- If the site's UI or message wording changes, update the page objects in `pages/` and the expected texts in `tests/`.

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| `npm run update-excel` seems to do nothing | The HTML report server is still running in that terminal. Press `Ctrl+C` first, or use a new terminal. |
| Excel still shows blank results | Close Excel and reopen the file from `test-cases/Test_Cases.xlsx` inside the project. |
| `python` not found | Use `python3 utils/update_excel.py`. |
| Booking test fails on dates | The site is shared, so a date may be taken. Run `npm test` again for new random dates. |
