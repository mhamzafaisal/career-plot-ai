import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

const ALL_ROUTES = [
  { path: '/', title: 'Overview', breadcrumb: 'Overview' },
  { path: '/cv-review', title: 'Review your CV', breadcrumb: 'Review your CV' },
  { path: '/projects', title: 'Project evidence', breadcrumb: 'Project evidence' },
  { path: '/matches', title: 'Job matches', breadcrumb: 'Job matches' },
  { path: '/drafts', title: 'Application drafts', breadcrumb: 'Application drafts' },
  { path: '/tracker', title: 'Application tracker', breadcrumb: 'Application tracker' },
  { path: '/interview', title: 'Interview practice', breadcrumb: 'Interview practice' },
  { path: '/roadmap', title: 'Skill roadmap', breadcrumb: 'Skill roadmap' },
  { path: '/messages', title: 'Recruiter messages', breadcrumb: 'Recruiter messages' },
  { path: '/pricing', title: 'Plans and pricing', breadcrumb: 'Plans and pricing' },
];

function findChromiumExecutable() {
  const localAppData = process.env.LOCALAPPDATA || '';
  const msPlaywrightDir = path.join(localAppData, 'ms-playwright');

  if (fs.existsSync(msPlaywrightDir)) {
    const entries = fs
      .readdirSync(msPlaywrightDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()
      .reverse();

    // Prefer full chromium-* first, then headless shell
    const ordered = [
      ...entries.filter((n) => n.startsWith('chromium-')),
      ...entries.filter((n) => n.startsWith('chromium_headless_shell-')),
    ];

    for (const dirName of ordered) {
      const candidates = [
        path.join(msPlaywrightDir, dirName, 'chrome-win', 'chrome.exe'),
        path.join(msPlaywrightDir, dirName, 'chrome-win64', 'chrome.exe'),
        path.join(
          msPlaywrightDir,
          dirName,
          'chrome-headless-shell-win64',
          'chrome-headless-shell.exe'
        ),
        path.join(
          msPlaywrightDir,
          dirName,
          'chrome-win',
          'headless_shell.exe'
        ),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          return candidate;
        }
      }
    }
  }

  const systemFallbacks = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const fallback of systemFallbacks) {
    if (fs.existsSync(fallback)) {
      return fallback;
    }
  }

  throw new Error(
    'No local Chromium, Edge, or Chrome executable found under %LOCALAPPDATA%\\ms-playwright or Program Files.'
  );
}

async function waitForServer(url, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.status === 200) {
        return;
      }
    } catch {
      // Server not ready yet
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url} to return HTTP 200.`);
}

function killServerTree(proc) {
  if (!proc || proc.killed) return;
  try {
    if (process.platform === 'win32' && proc.pid) {
      execFileSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], {
        stdio: 'ignore',
      });
    } else {
      proc.kill('SIGTERM');
    }
  } catch {
    // Ignore errors if already exited
  }
}

function assertNoProhibitedTrustClaims(bodyText, routePath) {
  assert.doesNotMatch(
    bodyText,
    /\b\d+\s*%\s*(chance|probability|odds|likelihood|match)\b/i,
    `Prohibited percentage probability/match claim found on ${routePath}`
  );
  assert.doesNotMatch(
    bodyText,
    /hiring probability\s*[:=]\s*\d+/i,
    `Prohibited hiring probability metric found on ${routePath}`
  );
  assert.doesNotMatch(
    bodyText,
    /(?<!never\s)(?<!without\s)(?<!zero\s)(?<!no\s)guaranteed\s+(job|employment|placement|offer)/i,
    `Prohibited employment guarantee claim found on ${routePath}`
  );
}

async function checkNoHorizontalOverflow(page, label) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert.ok(
    metrics.scrollWidth <= metrics.innerWidth,
    `Horizontal overflow on ${label}: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
  );
}

async function run() {
  const executablePath = findChromiumExecutable();
  console.log(`Using browser executable: ${executablePath}`);

  const cleanEnv = { ...process.env };
  delete cleanEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  delete cleanEnv.CLERK_SECRET_KEY;

  const nextBin = path.join(
    ROOT_DIR,
    'node_modules',
    'next',
    'dist',
    'bin',
    'next'
  );

  const serverProc = spawn(
    process.execPath,
    [nextBin, 'start', '-p', String(PORT)],
    {
      cwd: ROOT_DIR,
      env: cleanEnv,
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );

  let serverStderr = '';
  serverProc.stderr.on('data', (chunk) => {
    serverStderr += chunk.toString();
  });

  let browser;
  try {
    await waitForServer(`${BASE_URL}/`);
    console.log(`Next.js server ready at ${BASE_URL}`);

    browser = await chromium.launch({
      executablePath,
      headless: true,
    });

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      acceptDownloads: true,
    });

    // Spy on blocking browser dialogs/print to ensure zero usage
    await context.addInitScript(() => {
      window.__blockingDialogCalls = [];
      window.alert = (msg) => window.__blockingDialogCalls.push(`alert:${msg}`);
      window.confirm = (msg) => {
        window.__blockingDialogCalls.push(`confirm:${msg}`);
        return false;
      };
      window.print = () => window.__blockingDialogCalls.push('print');
    });

    const page = await context.newPage();

    const pageErrors = [];
    const consoleErrors = [];
    const http404s = [];

    page.on('pageerror', (err) => {
      pageErrors.push(err.message || String(err));
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const loc = msg.location()?.url || '';
        consoleErrors.push(loc ? `${msg.text()} [${loc}]` : msg.text());
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 400) {
        http404s.push(`${res.status()} ${res.url()}`);
      }
    });

    // Clear any leftover localStorage before starting
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => window.localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });

    // ------------------------------------------------------------------
    // 1. Verify all 10 routes load cleanly on Desktop (1440x900)
    // ------------------------------------------------------------------
    console.log('Step 1: Verifying all 10 routes at 1440x900...');
    for (const route of ALL_ROUTES) {
      await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'networkidle' });
      const h1Text = await page.locator('h1').first().textContent();
      assert.ok(
        h1Text && h1Text.toLowerCase().includes(route.title.toLowerCase()),
        `Expected H1 containing "${route.title}" on ${route.path}, got "${h1Text}"`
      );
      const navText = await page.locator('nav[aria-label="Breadcrumb"]').textContent();
      assert.ok(
        navText && navText.includes(route.breadcrumb),
        `Expected breadcrumb "${route.breadcrumb}" on ${route.path}, got "${navText}"`
      );
      const bodyText = await page.locator('body').innerText();
      assert.ok(
        bodyText.includes('Aisha Khan'),
        `Demo persona "Aisha Khan" missing on ${route.path}`
      );
      assertNoProhibitedTrustClaims(bodyText, route.path);
      await checkNoHorizontalOverflow(page, `desktop ${route.path}`);
    }
    console.log('  -> All 10 routes rendered cleanly with zero overflow.');

    // ------------------------------------------------------------------
    // 2. Flow 1: /cv-review Confirmation Gate -> Diagnostics & Overview
    // ------------------------------------------------------------------
    console.log('Step 2: Flow 1 (/cv-review confirmation gate)...');
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.getByText('Confirm your extracted CV details').waitFor();

    await page.goto(`${BASE_URL}/cv-review`, { waitUntil: 'networkidle' });
    await page.getByText('Awaiting human confirmation').waitFor();
    await page.getByText('Review', { exact: true }).first().waitFor();
    await page.getByText('Extracted', { exact: true }).nth(1).waitFor();

    await page.getByRole('button', { name: 'Confirm profile details' }).first().click();
    const confirmDialog = page.getByRole('dialog');
    await confirmDialog.waitFor();
    const dialogConfirmBtn = confirmDialog.getByRole('button', {
      name: 'Confirm profile details',
    });
    assert.equal(
      await dialogConfirmBtn.isDisabled(),
      true,
      'Confirm profile button must be disabled until checkbox is checked'
    );
    await confirmDialog.locator('#confirm-profile-checkbox').click();
    assert.equal(await dialogConfirmBtn.isDisabled(), false);
    await dialogConfirmBtn.click();

    await page.getByText('Verified', { exact: true }).first().waitFor();
    await page.getByText('Confirmed', { exact: true }).nth(1).waitFor();

    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    assert.equal(
      await page.getByText('Confirm your extracted CV details').count(),
      0,
      'Unconfirmed CV banner should clear after confirmation'
    );
    await page.getByText('CV profile confirmed:').waitFor();
    await page.getByText('4 of 5 requirements evidenced').first().waitFor();
    console.log('  -> Flow 1 passed.');

    // ------------------------------------------------------------------
    // 3. Flow 2: /projects Toggle Use in applications + Add file
    // ------------------------------------------------------------------
    console.log('Step 3: Flow 2 (/projects toggle & file attachment)...');
    await page.goto(`${BASE_URL}/projects`, { waitUntil: 'networkidle' });
    const useSwitch = page.locator('#use-in-applications-switch');
    assert.equal(await useSwitch.getAttribute('aria-checked'), 'true');
    await useSwitch.click();
    assert.equal(await useSwitch.getAttribute('aria-checked'), 'false');
    await page.getByText('Paused', { exact: true }).waitFor();

    // Propagates to /matches
    await page.goto(`${BASE_URL}/matches`, { waitUntil: 'networkidle' });
    await page.getByText('3 of 5 requirements evidenced').waitFor();
    await page
      .getByText(
        /Retail Inventory & Stock Ledger System.*toggled off from applications/i
      )
      .waitFor();

    // Propagates to /drafts Evidence used
    await page.goto(`${BASE_URL}/drafts`, { waitUntil: 'networkidle' });
    await page.getByText('1 active · 2 files').waitFor();

    // Propagates to /interview Examples you can draw on
    await page.goto(`${BASE_URL}/interview`, { waitUntil: 'networkidle' });
    await page.getByText('1 active', { exact: true }).waitFor();

    // Re-enable Retail Inventory & Stock Ledger System and attach a supporting file
    await page.goto(`${BASE_URL}/projects`, { waitUntil: 'networkidle' });
    await page.locator('#use-in-applications-switch').click();
    assert.equal(
      await page.locator('#use-in-applications-switch').getAttribute('aria-checked'),
      'true'
    );

    await page.getByRole('button', { name: 'Add a file or portfolio link +' }).click();
    const fileDialog = page.getByRole('dialog');
    await fileDialog.locator('#sf-name').fill('indexes.sql');
    await fileDialog.locator('#sf-label').fill('Composite query indexes');
    await fileDialog.getByRole('button', { name: 'Attach evidence' }).click();
    await page.getByText('indexes.sql', { exact: true }).waitFor();

    await page.goto(`${BASE_URL}/drafts`, { waitUntil: 'networkidle' });
    await page.getByText('indexes.sql', { exact: true }).first().waitFor();
    console.log('  -> Flow 2 passed.');

    // ------------------------------------------------------------------
    // 4. Flow 3: + Paste a vacancy -> /matches, /, /roadmap
    // ------------------------------------------------------------------
    console.log('Step 4: Flow 3 (+ Paste a vacancy propagation)...');
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Paste a vacancy' }).click();

    const pasteDialog = page.getByRole('dialog');
    await pasteDialog.locator('#pv-title').fill('TypeScript & Docker Intern');
    await pasteDialog.locator('#pv-company').fill('Ravi Cloud Labs');
    await pasteDialog
      .locator('#pv-description')
      .fill(
        'Required: TypeScript, React, SQL. Preferred: Docker containers for local development.'
      );
    await pasteDialog.getByRole('button', { name: 'Extract & add vacancy' }).click();
    await pasteDialog.getByText('Added TypeScript & Docker Intern at Ravi Cloud Labs').waitFor();
    await pasteDialog.getByRole('button', { name: 'View in Job matches' }).click();

    await page.waitForURL(/\/matches\?vacancyId=/);
    await page.getByText('TypeScript & Docker Intern — Ravi Cloud Labs').waitFor();
    await page.getByText('Type-safe JavaScript / TypeScript basics').waitFor();
    await page.getByText('Container basics (Docker) for local dev').waitFor();

    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.getByText('TypeScript & Docker Intern').first().waitFor();

    await page.goto(`${BASE_URL}/roadmap`, { waitUntil: 'networkidle' });
    await page
      .getByRole('heading', { name: 'TypeScript Fundamentals' })
      .waitFor();
    await page
      .getByRole('heading', { name: 'Container Basics (Docker)' })
      .waitFor();
    console.log('  -> Flow 3 passed.');

    // ------------------------------------------------------------------
    // 5. Flow 4: /drafts Export Gate + Diff Approval Gate + Clean Export
    // ------------------------------------------------------------------
    console.log('Step 5: Flow 4 (/drafts approval & export gates)...');
    await page.goto(`${BASE_URL}/drafts?vacancyId=vac-loomline`, {
      waitUntil: 'networkidle',
    });

    // Export modal blocks without accuracy checkbox
    await page.getByRole('button', { name: 'Export CV' }).click();
    let exportDialog = page.getByRole('dialog');
    await exportDialog.getByText('Confirm CV revision export').waitFor();
    assert.equal(
      await exportDialog.getByRole('button', { name: 'Confirm & export' }).isDisabled(),
      true,
      'Confirm & export must be disabled until accuracy checkbox is checked'
    );
    await exportDialog.getByRole('button', { name: 'Cancel' }).click();

    // Approve first CV diff via modal
    await page.getByRole('button', { name: 'Approve change' }).first().click();
    const approveDialog = page.getByRole('dialog');
    const confirmApproveBtn = approveDialog.getByRole('button', {
      name: 'Confirm approval',
    });
    assert.equal(
      await confirmApproveBtn.isDisabled(),
      true,
      'Confirm approval must be disabled until verification checkbox is checked'
    );
    await approveDialog.locator('#approve-verify-checkbox').click();
    assert.equal(await confirmApproveBtn.isDisabled(), false);
    await confirmApproveBtn.click();
    await page.getByText('1/2 approved').waitFor();

    // Clean export triggers download & updates export history without alert/confirm/print
    await page.getByRole('button', { name: 'Export CV' }).click();
    exportDialog = page.getByRole('dialog');
    await exportDialog.locator('#export-accuracy-checkbox').click();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      exportDialog.getByRole('button', { name: 'Confirm & export' }).click(),
    ]);
    assert.match(download.suggestedFilename(), /Loomline-Software-CV-Revision\.txt$/);
    await page.getByText('Loomline-Software-CV-Revision.txt').first().waitFor();

    const blockingCalls = await page.evaluate(() => window.__blockingDialogCalls);
    assert.equal(
      blockingCalls.length,
      0,
      `Unexpected blocking dialog/print calls: ${blockingCalls.join(', ')}`
    );
    console.log('  -> Flow 4 passed.');

    // ------------------------------------------------------------------
    // 6. Flow 5: /tracker External Submission Gate + Overview KPI Update
    // ------------------------------------------------------------------
    console.log('Step 6: Flow 5 (/tracker external submission gate & KPI)...');
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    const kpiSection = page.locator('section[aria-label="Search workspace metrics"]');
    const beforeDeadlinesText = await kpiSection.locator('h3, .text-3xl').nth(1).textContent();
    const beforeDeadlines = Number(beforeDeadlinesText.trim());

    await page.goto(`${BASE_URL}/tracker`, { waitUntil: 'networkidle' });
    await page
      .locator('[aria-label="Move stage for Software Developer Intern"]')
      .first()
      .click();
    await page.getByRole('option', { name: 'Applied' }).click();

    const extDialog = page.getByRole('dialog');
    await extDialog.getByText('Confirm external application submission').waitFor();
    const extConfirmBtn = extDialog.getByRole('button', {
      name: 'Confirm external submission',
    });
    assert.equal(
      await extConfirmBtn.isDisabled(),
      true,
      'Confirm external submission must be disabled until checkbox is checked'
    );
    await extDialog.locator('#external-submission-confirm-checkbox').click();
    assert.equal(await extConfirmBtn.isDisabled(), false);
    await extConfirmBtn.click();

    await page.getByText('Submitted', { exact: true }).first().waitFor();

    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    const afterDeadlinesText = await page
      .locator('section[aria-label="Search workspace metrics"] .text-3xl')
      .nth(1)
      .textContent();
    const afterDeadlines = Number(afterDeadlinesText.trim());
    assert.equal(
      afterDeadlines,
      beforeDeadlines - 1,
      `Expected upcoming deadlines to decrement from ${beforeDeadlines} to ${beforeDeadlines - 1}`
    );
    console.log('  -> Flow 5 passed.');

    // ------------------------------------------------------------------
    // 7. Flow 6: /interview Default Q2 + Live Answer Feedback
    // ------------------------------------------------------------------
    console.log('Step 7: Flow 6 (/interview Q2 default & live feedback)...');
    await page.goto(`${BASE_URL}/interview`, { waitUntil: 'networkidle' });
    await page.getByText('QUESTION 2 OF 5').waitFor();

    await page.getByRole('button', { name: 'Edit answer' }).click();
    const answerBox = page.locator('#practice-answer-textarea');
    await answerBox.fill('Short answer.');
    await page.getByText('0 of 3 checks met').waitFor();

    await answerBox.fill(
      'In api-routes.js I added Express request validation and verified 12 test cases using Node.js so invalid inputs are rejected early.'
    );
    await page.getByText('3 of 3 checks met').waitFor();
    await page.getByRole('button', { name: 'Save answer' }).click();
    await page.getByText('Saved', { exact: true }).waitFor();
    console.log('  -> Flow 6 passed.');

    // ------------------------------------------------------------------
    // 8. Flow 7: /roadmap Milestone Step Checkbox Toggle
    // ------------------------------------------------------------------
    console.log('Step 8: Flow 7 (/roadmap milestone step toggle)...');
    await page.goto(`${BASE_URL}/roadmap`, { waitUntil: 'networkidle' });
    const stepCheckbox = page.locator('#roadmap-automated-testing-s-2');
    await stepCheckbox.click();
    await page.getByText('Completed', { exact: true }).first().waitFor();
    await page.getByText('2 of 2 steps').first().waitFor();
    console.log('  -> Flow 7 passed.');

    // ------------------------------------------------------------------
    // 9. Flow 8: /messages Informed Consent Gate + Approve Reply Gate
    // ------------------------------------------------------------------
    console.log('Step 9: Flow 8 (/messages consent & approval gates)...');
    await page.goto(`${BASE_URL}/messages`, { waitUntil: 'networkidle' });
    await page
      .getByText('Informed consent required before summarizing or drafting')
      .waitFor();
    assert.equal(await page.locator('#recruiter-reply-editor').count(), 0);

    await page
      .getByRole('button', { name: /Analyze message & draft reply/i })
      .click();
    await page.getByText('Structured summary (consent granted)').waitFor();
    await page.locator('#recruiter-reply-editor').waitFor();

    const approveReplyBtn = page.getByRole('button', { name: 'Approve reply' });
    assert.equal(
      await approveReplyBtn.isDisabled(),
      true,
      'Approve reply must be disabled until review checkbox is checked'
    );
    await page.locator('#confirm-reply-msg-1').click();
    assert.equal(await approveReplyBtn.isDisabled(), false);
    await approveReplyBtn.click();
    await page
      .getByRole('button', { name: 'Mark reply as sent externally' })
      .waitFor();
    console.log('  -> Flow 8 passed.');

    // ------------------------------------------------------------------
    // 10. Flow 9: /pricing Plan Switch, Cohort Inquiry & 8 Principles
    // ------------------------------------------------------------------
    console.log('Step 10: Flow 9 (/pricing plan, cohort, 8 principles)...');
    await page.goto(`${BASE_URL}/pricing`, { waitUntil: 'networkidle' });
    await page.getByText('8 Governance Principles').waitFor();
    for (const principle of [
      'Data Minimization',
      'Informed Consent',
      'Transparency',
      'Accuracy',
      'User Control',
      'Security by Design',
      'Accessibility',
      'Lawful Third-Party Integration',
    ]) {
      await page.getByText(principle, { exact: false }).first().waitFor();
    }

    // Select Starter (Rs. 499/month) -> first "Select plan" button (Free is already selected)
    await page.getByRole('button', { name: 'Select plan' }).first().click();
    await page
      .locator('header')
      .getByText('Starter · Rs. 499')
      .waitFor();

    await page.locator('#cohort-institution').fill('GCUF Career Placement Office');
    await page.locator('#cohort-email').fill('placements@gcuf.edu.pk');
    await page
      .getByRole('button', { name: 'Request institutional cohort pack' })
      .click();
    await page.getByText('Cohort inquiry recorded').waitFor();
    console.log('  -> Flow 9 passed.');

    // ------------------------------------------------------------------
    // 11. Flow 10: Reset Demo + Mobile (390x844) All-10-Route Verification
    // ------------------------------------------------------------------
    console.log('Step 11: Flow 10 (Reset demo + 390x844 mobile viewport)...');
    await page.getByRole('button', { name: /Reset demo/i }).click();
    await page.getByText('Demo restored').waitFor();
    await page.locator('header').getByText('Free · Rs. 0').waitFor();

    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.getByText('Confirm your extracted CV details').waitFor();
    const resetActiveApps = await page
      .locator('section[aria-label="Search workspace metrics"] .text-3xl')
      .first()
      .textContent();
    assert.equal(resetActiveApps.trim(), '4');

    // Switch to Mobile 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of ALL_ROUTES) {
      await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'networkidle' });
      await checkNoHorizontalOverflow(page, `mobile ${route.path}`);
    }

    // Verify mobile slide-over drawer opens cleanly
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await page.getByRole('dialog', { name: 'Mobile navigation' }).waitFor();
    await page.getByRole('button', { name: 'Close navigation menu' }).click();
    console.log('  -> Flow 10 passed (all 10 mobile routes overflow-free).');

    assert.equal(
      pageErrors.length,
      0,
      `Uncaught pageerror(s) detected: ${pageErrors.join(' | ')}`
    );
    assert.equal(
      consoleErrors.length,
      0,
      `Console error(s) detected: ${consoleErrors.join(' | ')} (HTTP>=400: ${http404s.join(' | ')})`
    );

    console.log('ALL E2E PLAYWRIGHT VERIFICATION GATES PASSED (0 pageerrors, 0 console.errors).');
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    killServerTree(serverProc);
    serverProc.stdout?.destroy();
    serverProc.stderr?.destroy();
    serverProc.unref();
    if (serverStderr.trim()) {
      console.error('Server stderr:', serverStderr.trim());
    }
  }
}

run()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('E2E Playwright verification FAILED:', err);
    process.exit(1);
  });
