import sqlite3

import pytest

from app import create_app


@pytest.fixture()
def app(tmp_path):
    return create_app(
        {
            "TESTING": True,
            "DATABASE": tmp_path / "test_expenses.db",
            "SECRET_KEY": "test",
        }
    )


@pytest.fixture()
def client(app):
    return app.test_client()


def test_add_and_display_expense(client):
    response = client.post(
        "/expenses",
        data={
            "spent_on": "2026-06-13",
            "category": "食費",
            "amount": "1250",
            "note": "ランチ",
        },
        follow_redirects=True,
    )

    assert response.status_code == 200
    assert "支出を登録しました".encode() in response.data
    assert "ランチ".encode() in response.data
    assert "1,250".encode() in response.data


def test_rejects_invalid_amount(client):
    response = client.post(
        "/expenses",
        data={
            "spent_on": "2026-06-13",
            "category": "食費",
            "amount": "0",
            "note": "",
        },
        follow_redirects=True,
    )

    assert "金額は1円以上".encode() in response.data


def test_delete_expense(app, client):
    with sqlite3.connect(app.config["DATABASE"]) as connection:
        cursor = connection.execute(
            """
            INSERT INTO expenses (spent_on, category, amount, note)
            VALUES ('2026-06-13', '交通', 500, '電車')
            """
        )
        expense_id = cursor.lastrowid

    response = client.post(
        f"/expenses/{expense_id}/delete",
        data={"month": "2026-06"},
        follow_redirects=True,
    )

    assert response.status_code == 200
    assert "支出を削除しました".encode() in response.data
    assert "電車".encode() not in response.data
