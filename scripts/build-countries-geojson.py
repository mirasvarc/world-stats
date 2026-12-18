# Vygeneruje public/countries.geo.json z Natural Earth 1:50m (admin 0 countries).
#
# Použití:
#   curl -L -o /tmp/ne_50m.geojson \
#     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
#   python3 scripts/build-countries-geojson.py /tmp/ne_50m.geojson public/countries.geo.json public/countries.geo.json
#
# Argumenty: <Natural Earth GeoJSON> <stávající countries.geo.json (zdroj názvů)> <výstup>
# feature.id = ISO-3166 alpha-3 jako u World Bank, properties.name = název (zachovaný ze
# stávajícího souboru, u nových území NAME_EN). Souřadnice zaokrouhlené na 0,01°.
import json, sys
ne = json.load(open(sys.argv[1]))
old = json.load(open(sys.argv[2]))
out_path = sys.argv[3]
old_names = {f['id']: f['properties'].get('name') for f in old['features'] if len(str(f['id'])) == 3}

OVERRIDE = {'KSV': 'XKX'}                 # Kosovo: World Bank používá XKX
NO_DATA = {'SOL', 'CYN', 'KAS'}           # Somaliland, Sev. Kypr, Siachen – bez dat (jako dřív)
DROP_TO_NODATA_NAMES = {'Indian Ocean Ter.', 'Ashmore and Cartier Is.'}  # jinak duplicitní AUS

def round_coords(c):
    if isinstance(c[0], (int, float)):
        return [round(c[0], 2), round(c[1], 2)]
    return [round_coords(x) for x in c]

def dedupe_ring(r):
    out = []
    for p in r:
        if not out or out[-1] != p:
            out.append(p)
    return out

def clean(geom):
    t = geom['type']
    if t == 'Polygon':
        rings = [dedupe_ring(r) for r in round_coords(geom['coordinates'])]
        rings = [r for r in rings if len(r) >= 4]
        return {'type': t, 'coordinates': rings} if rings else None
    if t == 'MultiPolygon':
        polys = []
        for poly in round_coords(geom['coordinates']):
            rings = [dedupe_ring(r) for r in poly]
            rings = [r for r in rings if len(r) >= 4]
            if rings:
                polys.append(rings)
        return {'type': t, 'coordinates': polys} if polys else None
    raise ValueError(t)

features = []
for f in ne['features']:
    p = f['properties']
    iso = None
    for k in ('ISO_A3', 'ISO_A3_EH', 'WB_A3'):
        v = p.get(k)
        if v and v != '-99':
            iso = v
            break
    iso = iso or p.get('ADM0_A3')
    iso = OVERRIDE.get(iso, iso)
    if p.get('ADM0_A3') in NO_DATA or p.get('NAME') in DROP_TO_NODATA_NAMES:
        iso = '-99'
    name = old_names.get(iso) or p.get('NAME_EN') or p.get('NAME')
    g = clean(f['geometry'])
    if g is None:
        continue
    features.append({'type': 'Feature', 'id': iso, 'properties': {'name': name}, 'geometry': g})

ids = [f['id'] for f in features if f['id'] != '-99']
assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]
json.dump({'type': 'FeatureCollection', 'features': features}, open(out_path, 'w'), separators=(',', ':'), ensure_ascii=False)
print('features', len(features), 'countries', len(ids))
