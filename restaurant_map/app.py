import json
import time
from pathlib import Path

import requests
from flask import Flask, jsonify, render_template

app = Flask(__name__)

CACHE_FILE = Path(__file__).parent / "data_cache.json"
CACHE_TTL = 3600  # 1 hour

# 南行徳エリアのバウンディングボックス (south,west,north,east)
AREA_BBOX = "35.660,139.900,35.690,139.935"

OVERPASS_URL = "https://overpass-api.de/api/interpreter"

OVERPASS_QUERY = f"""
[out:json][timeout:30];
(
  node["amenity"~"restaurant|cafe|fast_food|bar|pub|food_court"]["name"]{AREA_BBOX};
  way["amenity"~"restaurant|cafe|fast_food|bar|pub|food_court"]["name"]{AREA_BBOX};
);
out center;
"""

AMENITY_LABELS = {
    "restaurant": "レストラン",
    "cafe": "カフェ",
    "fast_food": "ファストフード",
    "bar": "バー",
    "pub": "パブ",
    "food_court": "フードコート",
}


def fetch_from_overpass():
    resp = requests.post(OVERPASS_URL, data={"data": OVERPASS_QUERY}, timeout=35)
    resp.raise_for_status()
    elements = resp.json().get("elements", [])

    restaurants = []
    for el in elements:
        tags = el.get("tags", {})
        lat = el.get("lat") or el.get("center", {}).get("lat")
        lon = el.get("lon") or el.get("center", {}).get("lon")
        if not lat or not lon:
            continue

        amenity = tags.get("amenity", "")
        cuisine = tags.get("cuisine", "")
        opening_hours = tags.get("opening_hours", "")
        phone = tags.get("phone") or tags.get("contact:phone", "")
        website = tags.get("website") or tags.get("contact:website", "")

        restaurants.append({
            "id": el.get("id"),
            "name": tags.get("name", "名称不明"),
            "name_en": tags.get("name:en", ""),
            "lat": lat,
            "lon": lon,
            "amenity": amenity,
            "amenity_label": AMENITY_LABELS.get(amenity, amenity),
            "cuisine": cuisine,
            "opening_hours": opening_hours,
            "phone": phone,
            "website": website,
            "addr": tags.get("addr:full") or tags.get("addr:street", ""),
        })

    return restaurants


def get_restaurants():
    if CACHE_FILE.exists():
        data = json.loads(CACHE_FILE.read_text(encoding="utf-8"))
        if time.time() - data["timestamp"] < CACHE_TTL:
            return data["restaurants"]

    restaurants = fetch_from_overpass()
    CACHE_FILE.write_text(
        json.dumps({"timestamp": time.time(), "restaurants": restaurants}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return restaurants


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/restaurants")
def api_restaurants():
    try:
        data = get_restaurants()
        return jsonify({"ok": True, "count": len(data), "restaurants": data})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


@app.route("/api/refresh")
def api_refresh():
    CACHE_FILE.unlink(missing_ok=True)
    try:
        data = get_restaurants()
        return jsonify({"ok": True, "count": len(data)})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
