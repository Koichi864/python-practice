import re
import sqlite3
from datetime import date
from pathlib import Path

from flask import Flask, flash, redirect, render_template, request, url_for

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DATABASE = BASE_DIR / "expenses.db"
CATEGORIES = ("食費", "日用品", "交通", "住居", "娯楽", "医療", "教育", "その他")
MONTH_PATTERN = re.compile(r"^\d{4}-(0[1-9]|1[0-2])$")


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_mapping(
        DATABASE=DEFAULT_DATABASE,
        SECRET_KEY="local-expense-manager",
    )
    if test_config:
        app.config.update(test_config)

    def get_db():
        connection = sqlite3.connect(app.config["DATABASE"])
        connection.row_factory = sqlite3.Row
        return connection

    def init_db():
        with get_db() as connection:
            connection.execute(
                """
                CREATE TABLE IF NOT EXISTS expenses (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    spent_on TEXT NOT NULL,
                    category TEXT NOT NULL,
                    amount INTEGER NOT NULL CHECK (amount > 0),
                    note TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
                """
            )

    @app.route("/")
    def index():
        selected_month = request.args.get("month", date.today().strftime("%Y-%m"))
        if not MONTH_PATTERN.fullmatch(selected_month):
            selected_month = date.today().strftime("%Y-%m")

        with get_db() as connection:
            expenses = connection.execute(
                """
                SELECT id, spent_on, category, amount, note
                FROM expenses
                WHERE substr(spent_on, 1, 7) = ?
                ORDER BY spent_on DESC, id DESC
                """,
                (selected_month,),
            ).fetchall()
            category_totals = connection.execute(
                """
                SELECT category, SUM(amount) AS total
                FROM expenses
                WHERE substr(spent_on, 1, 7) = ?
                GROUP BY category
                ORDER BY total DESC
                """,
                (selected_month,),
            ).fetchall()

        total = sum(expense["amount"] for expense in expenses)
        return render_template(
            "index.html",
            categories=CATEGORIES,
            category_totals=category_totals,
            expenses=expenses,
            selected_month=selected_month,
            today=date.today().isoformat(),
            total=total,
        )

    @app.post("/expenses")
    def add_expense():
        spent_on = request.form.get("spent_on", "").strip()
        category = request.form.get("category", "").strip()
        amount_text = request.form.get("amount", "").replace(",", "").strip()
        note = request.form.get("note", "").strip()

        try:
            date.fromisoformat(spent_on)
        except ValueError:
            flash("正しい日付を入力してください。", "error")
            return redirect(url_for("index"))

        if category not in CATEGORIES:
            flash("カテゴリを選択してください。", "error")
            return redirect(url_for("index", month=spent_on[:7]))

        try:
            amount = int(amount_text)
        except ValueError:
            amount = 0

        if amount <= 0:
            flash("金額は1円以上で入力してください。", "error")
            return redirect(url_for("index", month=spent_on[:7]))

        if len(note) > 100:
            flash("メモは100文字以内で入力してください。", "error")
            return redirect(url_for("index", month=spent_on[:7]))

        with get_db() as connection:
            connection.execute(
                """
                INSERT INTO expenses (spent_on, category, amount, note)
                VALUES (?, ?, ?, ?)
                """,
                (spent_on, category, amount, note),
            )

        flash("支出を登録しました。", "success")
        return redirect(url_for("index", month=spent_on[:7]))

    @app.post("/expenses/<int:expense_id>/delete")
    def delete_expense(expense_id):
        selected_month = request.form.get("month", date.today().strftime("%Y-%m"))
        if not MONTH_PATTERN.fullmatch(selected_month):
            selected_month = date.today().strftime("%Y-%m")

        with get_db() as connection:
            connection.execute("DELETE FROM expenses WHERE id = ?", (expense_id,))

        flash("支出を削除しました。", "success")
        return redirect(url_for("index", month=selected_month))

    init_db()
    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True, port=5001)
