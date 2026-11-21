"""Leaderboard backend (SCRUM-48).

How it works:
    front end  fetch('/initialLeaderboard')
      -> Flask route below
      -> Supabase: READ every row from the food_actions table
      -> Python adds up a score per person and sorts it
      -> JSON back: [{"id": 1, "name": "Amy", "score": 5}, ...] (highest first)

The database is only ever read here. Nothing is inserted, updated or deleted.
"""
from flask import Blueprint, jsonify

# ---------------------------------------------------------------------------
# Table and column names, all in one place.
# NOTE: this table does not exist yet in Supabase. Change these names to
# match whatever table the group creates for Eaten/Binned clicks.
# ---------------------------------------------------------------------------
ACTIONS_TABLE = "food_actions"
USER_ID_COLUMN = "user_id"
USER_NAME_COLUMN = "user_name"
ACTION_COLUMN = "action"


def score_for_action(action):
    """The scoring rule: how many points one action is worth.

    +1 for each item eaten, -1 for each item binned, 0 for anything else.
    This is the ONLY place the rule lives, so changing it here changes the
    whole leaderboard (e.g. later: kg binned per person).
    """
    if not isinstance(action, str):
        return 0
    action = action.strip().lower()
    if action == "eaten":
        return 1
    if action == "binned":
        return -1
    return 0


def build_leaderboard(rows):
    """Turn raw database rows into the list the front end expects.

    Pure Python (no database), so it is easy to test.
    Sorted by score (highest first); ties are sorted by name A-Z.
    "id" is the position on the leaderboard: 1 is the top.
    """
    totals = {}  # user_id -> {"name": ..., "score": ...}
    for row in rows or []:
        user_id = row.get(USER_ID_COLUMN)
        if user_id not in totals:
            totals[user_id] = {
                "name": row.get(USER_NAME_COLUMN) or "Unknown",
                "score": 0,
            }
        totals[user_id]["score"] += score_for_action(row.get(ACTION_COLUMN))

    people = sorted(
        totals.values(),
        key=lambda person: (-person["score"], person["name"].lower()),
    )
    return [
        {"id": position, "name": person["name"], "score": person["score"]}
        for position, person in enumerate(people, start=1)
    ]


def fetch_food_actions(client):
    """READ every eaten/binned row from Supabase (select only)."""
    columns = f"{USER_ID_COLUMN},{USER_NAME_COLUMN},{ACTION_COLUMN}"
    response = client.table(ACTIONS_TABLE).select(columns).execute()
    return response.data


def create_leaderboard_blueprint(get_client):
    """Make the Flask routes for the leaderboard.

    get_client is a function that returns the Supabase client. app.py passes
    one that returns its existing connection, and the tests swap in a fake.
    """
    leaderboard_bp = Blueprint("leaderboard", __name__)

    @leaderboard_bp.route("/initialLeaderboard", methods=["GET"])
    def initial_leaderboard():
        try:
            rows = fetch_food_actions(get_client())
        except Exception as error:  # database down, table missing, etc.
            print(f"Leaderboard: could not read from Supabase: {error}")
            return jsonify([]), 500
        return jsonify(build_leaderboard(rows)), 200

    return leaderboard_bp
