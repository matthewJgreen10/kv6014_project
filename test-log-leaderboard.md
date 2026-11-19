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
