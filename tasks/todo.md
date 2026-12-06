# TrackGrad defect fixes

- [x] Confirm the working revision and inspect the four reported code paths.
- [x] Reproduce TG-01 through TG-04 on the unmodified local baseline.
- [x] Fix university name validation and rejected inserts (TG-01).
- [x] Isolate application row actions from row navigation (TG-02).
- [x] Restore focus to the university dialog opener (TG-03).
- [x] Classify a missing application university (TG-04).
- [x] Run the app suites and candidate coursework checks, including targeted regressions.
- [x] Record baseline and candidate results below.

## Verification

Working revision before edits is `d81aeaf71a14b4ecad6784fc14a5f7ba20418a42`. Only `README.md` differs from coursework commit `fbdc6a57310771e003442194e94e74bd1383a4bf`. The original app suite passed 167 frontend tests. The original `go test ./...` passed with no Go test files.

Live baseline reproduced all four issues. API-05 passed with HTTP 201. API-06 produced HTTP 500 with malformed JSON. PW-04 navigated to the recommendation checklist. NF-01 left focus on the page body. INT-03 passed its original persistence assertion and returned HTTP 500 with foreign-key details in the response.

### Targeted checks

| Defect | Candidate result |
| --- | --- |
| TG-01 | Both 255-character names round-tripped and both 256-character names returned one JSON HTTP 400. Rejected and duplicate inserts did not create notifications, a valid deadline did, and the form showed the API message and accepted a retry. |
| TG-02 | Mouse and keyboard Edit stayed on `/application`. The `APPLIED` status survived reload. Row click and Letters opened the checklist, and Delete remained independent. |
| TG-03 | Escape, Cancel, and Close restored the correct Add button, including the empty-state opener. Initial focus, tab order, and both wrap directions passed. University Edit and another dialog also passed. |
| TG-04 | The missing university returned one JSON HTTP 422, with no new application or recommendation-status rows. The valid control returns 201. Malformed requests return 400 and an unrelated database error returns 500. |

### Application and supplemental suites

`go test ./...` passed with no Go test files. `npm run test:run` passed 171 tests across 29 files, and frontend typecheck passed. The final focused frontend run passed 21 tests. The five supplemental API and four supplemental browser tests passed against the candidate. The browser supplement excludes a Vite hot-reload startup error by exact message and Vite client stack, and still checks for application errors during submission.

### Coursework harness

The native loopback baseline and candidate used separate fixture databases and result directories. API passed 8/8, integration passed 4/4, and quality passed 4/4. Playwright passed 5/5 after the scratch PW-04 evidence collector was adjusted to read the background heading while the modal is open. Its application assertions were unchanged. The first run, preserved separately, timed out on the evidence collector and passed 33/34 aggregate cases. The supplied coursework files and baseline artifacts were preserved.

The final `npm run test:all` exited 0 with 34/34 passing. It covered 8 unit, 8 API, 4 integration, 5 Selenium, 5 Playwright, and 4 quality cases. Both disposable stacks were stopped. The final run log is `trackgrad-qa/candidate/harness/test-results/named-runs/all-final.log` under the chat scratch directory.
