# Test log: leaderboard backend (SCRUM-48)

**Branch:** `leaderboard-backend` (from `main`)
**Date:** 19 Nov 2026
**Tool:** pytest 7 / Python 3.11, with the Supabase client mocked using `unittest.mock.MagicMock`
**What's being tested:** `GET /initialLeaderboard` returns `[{id, name, score}]`, sorted highest score first, where eaten = +1 and binned = −1.
**Approach:** test-first. The 16 tests were written before `leaderboard.py` existed, so the first runs were expected to fail.

## Test cases

| Area | Tests |
|---|---|
| Scoring rule | eaten gives +1; binned gives −1; an unknown action or None gives 0; "Eaten " and "BINNED" are still counted |
| Empty list | `[]` gives `[]`; `None` gives `[]`; the route on an empty table returns 200 and `[]` |
| Sorting | highest score comes first, and negative scores go last |
| Ties | equal scores are sorted by name A to Z, and the ids stay 1, 2, 3 |
| Data shape | each entry has exactly `id`, `name`, `score`; a missing name shows "Unknown"; two users called "Sam" are kept apart because we group by user_id |
| Route | returns JSON in the right shape; only ever calls `select` (never insert/update/delete); a database error returns 500 and `[]` |

## Runs

| Run | Command | Result | What failed and why | What I changed | Re-test |
|---|---|---|---|---|---|
| 1 | `python -m pytest tests -q` | Collection error | `ModuleNotFoundError: flask_cors`. The local Python didn't have the project's packages installed. This is an environment problem, not a code problem. | Installed `flask-cors` and `supabase` from `requirements.txt` | Run 2 |
| 2 | `python -m pytest tests -q` | Collection error | `ModuleNotFoundError: leaderboard`. This was expected, because the tests were written before the code. | Wrote `leaderboard.py` (`score_for_action`, `build_leaderboard`, `fetch_food_actions`, route blueprint) and registered it in `app.py` | Run 3 |
| 3 | `python -m pytest tests -q` | **16 passed** | None | None | n/a |
| 4 | `pytest` (plain command, as a teammate would type it) | Collection error | `ModuleNotFoundError: app`. Plain `pytest` doesn't add the project folder to Python's import path, but `python -m pytest` does. So it worked for me but would break for the group. | Added `pytest.ini` with `pythonpath = .` and `testpaths = tests` | Run 5 |
| 5 | `pytest -q` | **16 passed** | None | None | n/a |
| 6 | Mutation check: I deliberately removed the "sort ties by name" rule | 1 failed, 15 passed | `test_ties_are_ordered_by_name_and_ids_stay_in_order` failed. This is good, because it proves the tie test really checks something. | Put the tie-break rule back | Run 7 |
| 7 | `pytest -v` | **16 passed** | None | Added `pytest` to `requirements.txt` | n/a |

## Final check against the real database (read only)

I called the route through Flask's test client, using the real Supabase connection from `app.py`. Nothing was written or deleted.

- **Result:** status 500, body `[]`, and the error was `Could not find the table 'public.food_actions'`.
- **Meaning:** the code works and fails safely, but the group hasn't created a table yet for Eaten/Binned clicks. Real scores will show once that table exists, and its name and columns match the constants at the top of `leaderboard.py`.

## Known limits / next steps

- The score rule (+1/−1) isn't confirmed by Matthew yet. Only `score_for_action()` would need to change.
- The agreed long-term idea (flats competing on kg binned per person, with a weekly reset) needs extra columns (flat, weight, date). `build_leaderboard()` would then group by flat and filter by week.
- No front-end test was done. Matthew's page was not run against this route, because his branch isn't merged.

---

# Rebuild: simple version (24 Nov 2026)

## What changed and why

| Change | Why |
|---|---|
| Deleted `leaderboard.py` (Blueprint, constants, `food_actions`) | Matthew asked for code that's simpler to read. The `food_actions` table never existed. |
| Added `get_leaderboard(days=None)` plus three plain `@app.route` functions in `app.py` | Matthew's page now has buttons for all time, monthly and weekly. One small helper does all three, and `days` sets how far back it looks. |
| It reads `Waste_log` (User_ID, Reason, Wasted_on) and `User` (User_id, name), then matches `User_ID` to `User_id` in Python | The real data is in these two tables in the FoodWaste project. It does two plain `select` queries, so nothing is written. |
| Weekly is `Wasted_on` from 7 days ago to today, monthly is the last 30 days, and a log with no date only counts for all time | This matches Matthew's spec. A date that includes a time (e.g. `2026-11-20T10:30:00`) still works. |
| Added a "TODO: team to agree one database" comment | `main` already points `app.py` at FoodWaste (`rbbbhq...`), so the leaderboard just reuses that connection, and no second client was needed. |
| Rewrote the tests: 13 mocked tests and a fake client that returns `Waste_log` and `User` rows | The old tests checked functions that no longer exist. |

## Runs

| Run | Command | Result | What failed and why | What I changed | Re-test |
|---|---|---|---|---|---|
| R0 | `pytest -q` on the branch after updating from `main` | 6 failed, 10 passed | Someone on `main` had renamed the table and column constants to `Waste_log`/`Reason`, but the old tests still used `user_id`/`action` rows, so the scores came out as 0. The old design didn't match the real two-table data either. | Rebuilt it as described above | R1 |
| R1 | `pytest -q` | **13 passed** | None | None | n/a |
| R2 | Mutation check: I changed the date filter from `< cutoff` to `<= cutoff` (an off-by-one mistake) | 2 failed, 11 passed | The weekly and monthly tests caught that logs from exactly 7 or 30 days ago were dropped. Good: the boundary tests work. | Put back `< cutoff` | R3 |
| R3 | `pytest -q` | **13 passed** | None | None | n/a |

## Tests

- **Scoring:** eaten +1, binned −1; " Eaten " and "BINNED" still count; an unknown reason scores 0.
- **Empty list:** all three routes return 200 and `[]` when there are no logs.
- **Sorting and ties:** highest score first with ids 1, 2, 3; ties go A to Z by name; a user missing from `User` shows as "Unknown".
- **Time periods:** all time counts everything; monthly includes exactly 30 days ago but not 31; weekly includes exactly 7 days ago but not 8; a missing date only counts for all time.
- **Safety:** only `select` is used on `Waste_log` and `User`; a database error returns 500 and `[]` on all three routes.

## Final check against the real database: not done yet

- **Status:** skipped for now. Only the 13 mocked tests have been run.
- **Why:** the FoodWaste Supabase project blocks anonymous reads of `Waste_log` and `User` (a read-only `curl` with the publishable key returned `permission denied`, error 42501). Reads only work after a user logs in, which is the same way `User.py` works after `/api/login`.
- **How to do it:** log in with a test account, open `/insight` and click all time, monthly and weekly. You could also log in first and then call the three routes.
- **Expected result:** all time gives Tester 2 = 2 and Test User = −2; monthly gives the same; weekly gives only Tester 2 = 1.
- **Note:** each Waste_log row counts as +1 or −1, and `Quantity` is ignored. If the real numbers don't match, check this first.
