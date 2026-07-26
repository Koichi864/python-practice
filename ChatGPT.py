sales = {
    "東京": 500,
    "大阪": 300,
    "名古屋": 200,
    "福岡": 400,
    "札幌": 150
}

high_sales = {k: v for k, v in sales.items() if v> 300}

for name in high_sales:
    print(name)

    print(f"\n支店数: {len(high_sales)}")
    print(f"\合計売上: {sum(high_sales.values())}")