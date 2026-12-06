"""Tests for the daily quiz routes (SCRUM-46).

The real Supabase is never used: each test swaps app.supabase for a fake.
The fake question includes "correct_answer", the column the team still has to add.
"""
from datetime import date
from types import SimpleNamespace
from unittest.mock import MagicMock

import app as app_module


def test_daily_quiz_page_renders_frontend():
    response = app_module.app.test_client().get("/dailyquiz")

    assert response.status_code == 200
    assert b"Daily Food-Waste Quiz" in response.data
    assert b"home/dailyQuiz.js" in response.data


QUESTION = {
    "question_id": 1,
    "question_text": "Which of these can you freeze to stop it going off?",
    "category": "storage",
    "active_date": date.today().isoformat(),
    "options": ["Bread", "Lettuce", "Cucumber"],
    "correct_answer": "Bread",
}


def fake_supabase(questions, score=3, score_saved=True):
    """Fake client with one fake table per name.
    Daily_questions selects return `questions`; User selects return the user's score;
    User updates return the changed row (or [] when RLS blocks it); calls are recorded."""
    client = MagicMock()
    tables = {name: MagicMock() for name in ["Daily_questions", "Question_Response", "User"]}
    tables["Daily_questions"].select.return_value.eq.return_value.execute.return_value = MagicMock(data=questions)
    tables["User"].select.return_value.eq.return_value.execute.return_value = MagicMock(
        data=[{"score": score}])
    tables["User"].update.return_value.eq.return_value.execute.return_value = MagicMock(
        data=[{"User_id": 5}] if score_saved else [])
    client.table.side_effect = lambda name: tables[name]
    client.tables = tables  # so tests can look at each table
    return client


def use_fake(monkeypatch, questions, logged_in_id=5, **fake_options):
    """Fake the database and the logged-in user (logged_in_id=None means nobody is logged in)."""
    client = fake_supabase(questions, **fake_options)
    monkeypatch.setattr(app_module, "supabase", client)
    if logged_in_id is None:
        monkeypatch.delattr(app_module, "user", raising=False)
    else:
        fake_user = SimpleNamespace(id=logged_in_id, name="Tester 2", email="tester@example.com")
        monkeypatch.setattr(app_module, "user", fake_user, raising=False)
    return client, app_module.app.test_client()


def inserted_rows(client):
    """The rows the route tried to save to Question_Response."""
    return [call.args[0] for call in client.tables["Question_Response"].insert.call_args_list]


def score_updates(client):
    """The (new values, User_id) pairs the route tried to save to User."""
    user = client.tables["User"]
    return [(u.args[0], e.args) for u, e in zip(user.update.call_args_list,
                                                 user.update.return_value.eq.call_args_list)]


# ---------- GET /dailyQuiz ----------

def test_daily_quiz_returns_todays_question_without_the_answer(monkeypatch):
    client, http = use_fake(monkeypatch, [QUESTION])
    response = http.get("/dailyQuiz")
    assert response.status_code == 200
    assert response.get_json() == [{
        "question_id": 1,
        "question_text": QUESTION["question_text"],
        "category": "storage",
        "options": ["Bread", "Lettuce", "Cucumber"],
    }]
    # it filtered on today's date
    client.tables["Daily_questions"].select.return_value.eq.assert_called_with(
        "active_date", date.today().isoformat())


def test_no_question_today_returns_empty_list(monkeypatch):
    _, http = use_fake(monkeypatch, [])
    response = http.get("/dailyQuiz")
    assert response.status_code == 200
    assert response.get_json() == []


def test_daily_quiz_database_error_returns_500(monkeypatch):
    client, http = use_fake(monkeypatch, [])
    client.tables["Daily_questions"].select.return_value.eq.return_value.execute.side_effect = Exception("down")
    response = http.get("/dailyQuiz")
    assert response.status_code == 500
    assert response.get_json() == []


# ---------- POST /submitQuiz ----------

def test_right_answer_scores_a_point_and_is_saved(monkeypatch):
    client, http = use_fake(monkeypatch, [QUESTION])
    response = http.post("/submitQuiz", json={"question_id": 1, "answer": "  bread "})
    assert response.status_code == 200
    assert response.get_json() == {"correct": True, "points": 1}
    assert inserted_rows(client) == [{
        "user_id": 5, "question_id": 1, "answer": "  bread ",
        "answered_on": date.today().isoformat(),
    }]


def test_wrong_answer_scores_zero_and_is_still_saved(monkeypatch):
    client, http = use_fake(monkeypatch, [QUESTION])
    response = http.post("/submitQuiz", json={"question_id": 1, "answer": "Lettuce"})
    assert response.status_code == 200
    assert response.get_json() == {"correct": False, "points": 0}
    assert len(inserted_rows(client)) == 1


def test_unknown_question_returns_404_and_saves_nothing(monkeypatch):
    client, http = use_fake(monkeypatch, [])
    response = http.post("/submitQuiz", json={"question_id": 99, "answer": "Bread"})
    assert response.status_code == 404
    assert inserted_rows(client) == []


def test_missing_fields_returns_400(monkeypatch):
    client, http = use_fake(monkeypatch, [QUESTION])
    response = http.post("/submitQuiz", json={"question_id": 1})
    assert response.status_code == 400
    assert inserted_rows(client) == []


def test_question_without_correct_answer_column_saves_nothing(monkeypatch):
    # this is what happens on the real table today, before the column is added
    question = {k: v for k, v in QUESTION.items() if k != "correct_answer"}
    client, http = use_fake(monkeypatch, [question])
    response = http.post("/submitQuiz", json={"question_id": 1, "answer": "Bread"})
    assert response.status_code == 500
    assert inserted_rows(client) == []


def test_not_logged_in_returns_401_and_saves_nothing(monkeypatch):
    client, http = use_fake(monkeypatch, [QUESTION], logged_in_id=None)
    response = http.post("/submitQuiz", json={"question_id": 1, "answer": "Bread"})
    assert response.status_code == 401
    assert inserted_rows(client) == []


def test_user_id_sent_in_the_form_is_ignored(monkeypatch):
    # someone sends another user's id: the answer is still saved for the logged-in user
    client, http = use_fake(monkeypatch, [QUESTION], logged_in_id=5)
    http.post("/submitQuiz", json={"user_id": 1, "question_id": 1, "answer": "Bread"})
    assert inserted_rows(client)[0]["user_id"] == 5


# ---------- User.score ----------

def test_right_answer_adds_the_points_to_the_users_score(monkeypatch):
    client, http = use_fake(monkeypatch, [QUESTION], logged_in_id=5, score=3)
    response = http.post("/submitQuiz", json={"question_id": 1, "answer": "Bread"})
    assert response.status_code == 200
    assert score_updates(client) == [({"score": 4}, ("User_id", 5))]  # 3 + 1, only user 5's row


def test_empty_score_counts_as_zero(monkeypatch):
    client, http = use_fake(monkeypatch, [QUESTION], score=None)
    http.post("/submitQuiz", json={"question_id": 1, "answer": "Bread"})
    assert score_updates(client) == [({"score": 1}, ("User_id", 5))]


def test_wrong_answer_does_not_change_the_score(monkeypatch):
    client, http = use_fake(monkeypatch, [QUESTION])
    http.post("/submitQuiz", json={"question_id": 1, "answer": "Lettuce"})
    client.tables["User"].update.assert_not_called()


def test_score_blocked_by_rls_returns_500(monkeypatch):
    # RLS does not raise an error, it just changes 0 rows
    client, http = use_fake(monkeypatch, [QUESTION], score_saved=False)
    response = http.post("/submitQuiz", json={"question_id": 1, "answer": "Bread"})
    assert response.status_code == 500
    assert response.get_json() == {"error": "answer saved but the score could not be updated"}
