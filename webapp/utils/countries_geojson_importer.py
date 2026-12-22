import json
import urllib.request

URL = ("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson")
OUT = "world-countries.geo.json"

# Nekatere drzave nimajo kodo (aka Kosovo, Tajvan, ...) zato jim dodelimo -99
MISSING = "-99"


def code(props, primary, fallback):
    value = props.get(primary)
    if value in (None, MISSING) or "-" in value:
        value = props.get(fallback)
    return value if value else MISSING


with urllib.request.urlopen(URL, timeout=180) as resp:
    src = json.load(resp)

output = []
for feat in src["features"]:
    p = feat["properties"]
    output.append({
        "type": "Feature",
        "properties": {
            "country": p["ADMIN"],
            "ISO3166-1-Alpha-3": code(p, "ISO_A3", "ISO_A3_EH"),
            "ISO3166-1-Alpha-2": code(p, "ISO_A2", "ISO_A2_EH"),
        },
        "geometry": feat["geometry"],
    })

with open(OUT, "w", encoding="utf-8") as f:
    f.write('{"type":"FeatureCollection","features":[\n')
    f.write(",\n".join(json.dumps(x, ensure_ascii=False) for x in output))
    f.write("\n]}\n")