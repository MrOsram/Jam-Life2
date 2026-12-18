from django.test import SimpleTestCase
from .split_quote import calculate_split_quote


class SplitQuoteTests(SimpleTestCase):
    def test_seller_fee_and_post_discount_commission(self):
        q = calculate_split_quote(gross_toman=1_000_000, discount_toman=100_000, gateway_fee_irr=4200)
        self.assertEqual(q.payable_irr, 9_000_000)
        self.assertEqual(q.platform_irr, 90_000)
        self.assertEqual(q.seller_before_gateway_fee_irr, 8_910_000)
        self.assertEqual(q.seller_after_gateway_fee_irr, 8_905_800)
        self.assertEqual(q.seller_after_gateway_fee_irr + q.platform_irr + q.gateway_fee_irr, q.payable_irr)

    def test_rounding_and_different_rate(self):
        q = calculate_split_quote(gross_toman=101, discount_toman=0, gateway_fee_irr=0, platform_rate_bps=101)
        self.assertEqual(q.platform_irr, 10)
        self.assertEqual(q.seller_after_gateway_fee_irr, 1000)

    def test_invalid_input_does_not_create_preview(self):
        for kwargs in [dict(gross_toman=True, discount_toman=0, gateway_fee_irr=0),
                       dict(gross_toman=100, discount_toman=100, gateway_fee_irr=0),
                       dict(gross_toman=100, discount_toman=0, gateway_fee_irr=-1),
                       dict(gross_toman=100, discount_toman=0, gateway_fee_irr=1000),
                       dict(gross_toman=100, discount_toman=0, gateway_fee_irr=0, platform_rate_bps=10001)]:
            with self.subTest(kwargs=kwargs), self.assertRaises(ValueError):
                calculate_split_quote(**kwargs)
