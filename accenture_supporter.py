import os
import json
import random
import datetime
import sys

try:
    import anthropic
    CLAUDE_AVAILABLE = True
except ImportError:
    CLAUDE_AVAILABLE = False

DIARY_FILE = os.path.join(os.path.dirname(__file__), "diary.json")

# ─────────────────────────────────────────────
# 励ましメッセージ (疲れ度別)
# ─────────────────────────────────────────────
MESSAGES = {
    "light": [  # 1-3
        "今日は比較的楽な一日だったね。その余裕、明日のエネルギーに変えよう。",
        "余力があるうちに、ちょっと自分へのご褒美を。十分頑張っているよ。",
        "コンサルの仕事は波があるもの。今日のこの感覚を覚えておいて。",
        "調子がいい日こそ、自分の成長を振り返るチャンス。確実に前に進んでる。",
        "体が軽い日は、心も整理できる日。今日の自分を褒めてあげて。",
    ],
    "medium": [  # 4-6
        "今日もよく踏ん張った。クライアントに向き合い続けることが、プロの証明だ。",
        "アクセンチュアで生き抜くこと自体、すでに大きな才能の証だよ。",
        "しんどい日があるから、いい日の価値がわかる。今日の経験は全部糧になる。",
        "デリバリーのプレッシャーは本物だけど、あなたは毎日それと向き合っている。それだけで誇りに思っていい。",
        "コンサルの仕事は孤独に見えるけど、あなたの努力はちゃんと誰かの役に立っている。",
        "今日乗り越えたこと、1年後の自分が感謝するはず。",
        "完璧じゃなくていい。今日のあなたで十分すぎるくらい頑張っている。",
    ],
    "heavy": [  # 7-8
        "本当に、本当によく頑張った。今日は全力で戦ったんだね。",
        "しんどいのは、それだけ本気でやっている証拠。逃げずに向き合っている自分を誇って。",
        "今夜はゆっくり休もう。疲れた体と心は、明日の朝に向けて回復中。",
        "アクセンチュアの激務の中で踏み留まっていること自体、あなたの強さを物語っている。",
        "何が辛かったか、ちゃんと日記に書き出してみて。書くことで少し楽になるから。",
        "今日だけを見て落ち込まないで。あなたの成長は確実に積み上がっている。",
        "誰だって限界を感じる日がある。感じること自体、まだ前を向いている証拠だよ。",
    ],
    "critical": [  # 9-10
        "今日は本当に限界まで頑張ったんだね。まず、深呼吸してみて。",
        "これだけ追い込まれても、まだここにいるあなたはすごい。本当に、すごい。",
        "今夜は早く寝てください。全力を出した自分へのご褒美は、しっかりした休息だから。",
        "しんどすぎる日が続くなら、誰かに話してみて。上司でも友人でも。一人で抱えなくていい。",
        "アクセンチュアのプレッシャーは本物。でも、あなたはそれ以上の存在だよ。",
        "今日だけは全部忘れて、好きなもの食べて、ゆっくりしてください。それが明日への一番の投資。",
        "限界を感じることは、弱さじゃない。自分を知っているということ。それがこれからの武器になる。",
    ],
}

ACCENTURE_QUOTES = [
    "コンサルタントは、答えを持つ人ではなく、答えを導き出せる人。あなたはその力を持っている。",
    "クライアントのために考え続けること、それがあなたの仕事の誇り。",
    "スライド1枚1枚に、あなたの知性と誠実さが宿っている。",
    "ミーティングの準備、資料の修正、深夜の調査。その全部が、あなたを一流にしていく。",
    "今日失敗したことは、次の成功のための最高の教科書になる。",
    "アクセンチュアで揉まれた経験は、どこに行っても通用する本物の力になる。",
    "プロジェクトが辛い時こそ、終わった後の達成感は格別だ。",
    "周りの優秀な人たちに圧倒される日もある。でも、あなたもその一員に選ばれた人だ。",
    "変化を恐れず、クライアントと共に走り続ける。それがコンサルタントの醍醐味。",
    "今日のフィードバックが痛くても、それはあなたを信頼しているからこそ。",
]


def load_diary():
    if os.path.exists(DIARY_FILE):
        with open(DIARY_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return []


def save_diary(entries):
    with open(DIARY_FILE, "w", encoding="utf-8") as f:
        json.dump(entries, f, ensure_ascii=False, indent=2)


def get_fatigue_messages(level: int) -> list[str]:
    if level <= 3:
        return MESSAGES["light"]
    elif level <= 6:
        return MESSAGES["medium"]
    elif level <= 8:
        return MESSAGES["heavy"]
    else:
        return MESSAGES["critical"]


def print_banner():
    banner = """
╔══════════════════════════════════════════════════════╗
║        アクセンチュア応援アプリ  ver 1.0              ║
║        〜 今日もお疲れ様。あなたは十分すごい 〜        ║
╚══════════════════════════════════════════════════════╝
"""
    print(banner)


def print_menu():
    print("\n┌─────────────────────────────────────┐")
    print("│  何をしますか？                      │")
    print("│                                     │")
    print("│  [1] 今日の疲れ度を入力して励ます      │")
    print("│  [2] ランダム励ましメッセージ          │")
    print("│  [3] 今日の日記を書く                 │")
    print("│  [4] 過去の日記を振り返る             │")
    print("│  [5] AI（Claude）に励ましてもらう     │")
    print("│  [q] 終了                            │")
    print("└─────────────────────────────────────┘")


def feature_fatigue():
    print("\n▶ 今日の疲れ度を教えてください（1=余裕 〜 10=もう限界）")
    while True:
        try:
            level = int(input("  疲れ度 >> "))
            if 1 <= level <= 10:
                break
            print("  1〜10の数字を入力してください。")
        except ValueError:
            print("  数字を入力してください。")

    messages = get_fatigue_messages(level)
    msg = random.choice(messages)

    stars = "★" * level + "☆" * (10 - level)
    print(f"\n  疲れ度: [{stars}] {level}/10")
    print("\n╔══════════════════════════════════════════════╗")
    for line in msg.split("。"):
        line = line.strip()
        if line:
            print(f"║  {line}。")
    print("╚══════════════════════════════════════════════╝")


def feature_random():
    msg = random.choice(ACCENTURE_QUOTES)
    print("\n╔══════════════════════════════════════════════╗")
    print(f"║  {msg}")
    print("╚══════════════════════════════════════════════╝")


def feature_write_diary():
    print("\n▶ 今日のことを書き出してみましょう。")
    print("  （つらかったこと、悩んでいること、何でも OK。書くだけで少し楽になるよ）")
    print("  ※ 書き終わったら空行のまま Enter を押してください。\n")

    lines = []
    while True:
        line = input("  > ")
        if line == "":
            break
        lines.append(line)

    if not lines:
        print("  何も書かれませんでした。また気が向いたら書いてね。")
        return

    mood_input = input("\n  今の気分を一言で表すと？ >> ")
    entry = {
        "date": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "mood": mood_input,
        "content": "\n".join(lines),
    }

    entries = load_diary()
    entries.append(entry)
    save_diary(entries)

    print("\n  日記を保存しました。書いてくれてありがとう。")
    print("  言葉にすることで、少しだけ荷物が軽くなったかな？")


def feature_view_diary():
    entries = load_diary()
    if not entries:
        print("\n  まだ日記がありません。[3] から最初の一言を書いてみよう。")
        return

    print(f"\n  過去の記録: {len(entries)}件\n")
    for i, entry in enumerate(reversed(entries[-5:]), 1):
        print(f"  ─── {entry['date']} ───")
        print(f"  気分: {entry.get('mood', '未記入')}")
        content_lines = entry["content"].split("\n")
        for l in content_lines:
            print(f"  {l}")
        print()

    if len(entries) > 5:
        print(f"  ※ 最新5件を表示（全{len(entries)}件）")


def feature_ai_encouragement():
    if not CLAUDE_AVAILABLE:
        print("\n  anthropic ライブラリが見つかりません。")
        print("  ターミナルで以下を実行してください:")
        print("    pip install anthropic")
        return

    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        print("\n  ANTHROPIC_API_KEY が設定されていません。")
        print("  ターミナルで以下を実行してください:")
        print("    $env:ANTHROPIC_API_KEY = 'sk-ant-...'")
        return

    print("\n▶ 今日どんなことがありましたか？ 状況を教えてください。")
    print("  （例: 上司に資料をダメ出しされた、残業が続いている、クライアントが難しい…）")
    situation = input("  >> ").strip()

    if not situation:
        print("  何も入力されませんでした。")
        return

    print("\n  Claude に励ましてもらっています...\n")

    client = anthropic.Anthropic(api_key=api_key)

    prompt = f"""あなたはアクセンチュアで働く社員の心強い応援者です。
コンサルティング業界の厳しさや、アクセンチュアの文化（デリバリー重視、クライアントファースト、激務、スライド作成、提案活動など）をよく理解しています。

以下の状況を聞いて、その人に寄り添い、温かく、具体的に励ましてください。
説教や一般論ではなく、その人の気持ちに共感しながら、前を向く力になる言葉をかけてください。
日本語で、150字〜250字程度で答えてください。

【今日の状況】
{situation}
"""

    try:
        message = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=512,
            messages=[{"role": "user", "content": prompt}],
        )
        response = message.content[0].text
        print("╔══════════════════════════════════════════════╗")
        print("║  Claude からのメッセージ")
        print("╠══════════════════════════════════════════════╣")
        for line in response.strip().split("\n"):
            print(f"║  {line}")
        print("╚══════════════════════════════════════════════╝")
    except Exception as e:
        print(f"  エラーが発生しました: {e}")


def main():
    print_banner()
    print("  アクセンチュアで苦しんでいるあなたへ。")
    print("  このアプリはあなたの味方です。いつでもここに来てください。")

    while True:
        print_menu()
        choice = input("\n  選択 >> ").strip().lower()

        if choice == "1":
            feature_fatigue()
        elif choice == "2":
            feature_random()
        elif choice == "3":
            feature_write_diary()
        elif choice == "4":
            feature_view_diary()
        elif choice == "5":
            feature_ai_encouragement()
        elif choice in ("q", "quit", "exit"):
            print("\n  今日もお疲れ様でした。")
            print("  ゆっくり休んで、また明日。あなたなら大丈夫。\n")
            sys.exit(0)
        else:
            print("  1〜5 か q を入力してください。")


if __name__ == "__main__":
    main()
