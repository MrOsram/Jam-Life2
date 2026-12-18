"""Apply operator-reviewed public metadata only to already visible menus."""
import json
import math
import os
from datetime import date

DIRECTORY = json.loads(os.environ.get('JAM_DIRECTORY_JSON') or '{}')
CATEGORIES = {'restaurant', 'market', 'hyper', 'pastry', 'fashion', 'home', 'services'}


def public_details(business, products):
    profile = DIRECTORY.get('businesses', {}).get(str(business.pk), {})
    if profile.get('owner') != business.owner_id:
        profile = {}
    category = profile.get('category')
    coords = profile.get('coordinates')
    if not (isinstance(coords, list) and len(coords) == 2 and
            all(type(n) in (float, int) and math.isfinite(n) for n in coords) and
            abs(coords[0]) <= 85 and abs(coords[1]) <= 180 and any(coords)):
        coords = None
    offers = []
    for product in products:
        match = profile.get('products', {}).get(str(product.pk), {})
        sku = match.get('sku')
        standard = DIRECTORY.get('catalog', {}).get(sku, {})
        if not sku or match.get('name') != product.name or not all(
            isinstance(standard.get(k), str) and standard[k].strip()
            for k in ('brand', 'name', 'variant', 'unit')
        ):
            continue
        try:
            checked = date.fromisoformat(match['checked'])
        except (KeyError, ValueError, TypeError):
            continue
        if checked > date.today():
            continue
        offers.append({'key': sku, 'label': ' · '.join(standard[k] for k in ('brand', 'name', 'variant', 'unit')),
                       'price': product.price_toman, 'available': product.is_available,
                       'checked': checked.isoformat() if product.price_toman == match.get('price') else None})
    return {'category': category if category in CATEGORIES else 'other',
            'verified': profile.get('verified') is True, 'featured': profile.get('featured') is True,
            'coordinates': coords, 'offers': offers,
            'catalog_items': [{'id': p.pk, 'name': p.name, 'price': p.price_toman} for p in products if p.is_available]}
