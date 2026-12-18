from types import SimpleNamespace as Row
from unittest import TestCase
from unittest.mock import patch
from .discovery import DIRECTORY, public_details


class DiscoveryTest(TestCase):
    def setUp(self):
        self.business = Row(pk=7, owner_id=3)
        self.product = Row(pk=9, name='شیر', price_toman=500, is_available=True)
        self.profile = {'owner': 3, 'verified': True, 'coordinates': [91, 52], 'products': {
            '9': {'sku': 'abc', 'name': 'شیر', 'checked': '2024-01-01', 'price': 500}}}
        state = patch.dict(DIRECTORY, {'businesses': {'7': self.profile}, 'catalog': {
            'abc': {'name': 'شیر', 'brand': 'test', 'variant': 'low fat', 'unit': '1L'}}})
        state.start()
        self.addCleanup(state.stop)

    def detail(self):
        return public_details(self.business, [self.product])

    def test_untrusted_location(self):
        self.assertIsNone(self.detail()['coordinates'])
        self.profile['coordinates'] = [27, 52]
        self.assertEqual(self.detail()['coordinates'], [27, 52])

    def test_transfer(self):
        self.assertTrue(self.detail()['verified'])
        self.business.owner_id = 4
        self.assertFalse(self.detail()['verified'])
        self.assertEqual(self.detail()['offers'], [])

    def test_rename(self):
        self.product.name += ' 250ml'
        self.assertEqual(self.detail()['offers'], [])

    def test_price_change(self):
        self.assertEqual(self.detail()['offers'][0]['checked'], '2024-01-01')
        self.product.price_toman += 1
        self.assertIsNone(self.detail()['offers'][0]['checked'])

    def test_unavailable(self):
        self.product.is_available = False
        self.assertFalse(self.detail()['catalog_items'])
        self.assertFalse(self.detail()['offers'][0]['available'])
