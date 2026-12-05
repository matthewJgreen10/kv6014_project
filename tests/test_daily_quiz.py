import app as app_module


def test_daily_quiz_route_renders_quiz_page():
    response = app_module.app.test_client().get("/dailyquiz")

    assert response.status_code == 200
    assert b"Daily Food-Waste Quiz" in response.data
    assert b"home/dailyQuiz.js" in response.data
