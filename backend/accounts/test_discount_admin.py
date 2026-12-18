from django.test import TestCase
from rest_framework.test import APIClient
from accounts.models import User, AdminAction
from businesses.models import Business


class DiscountAdminTests(TestCase):
    def setUp(self):
        self.admin = User.objects.create_user(phone="09123330101", role=User.Role.ADMIN)
        self.owner = User.objects.create_user(phone="09123330102")
        self.business = Business.objects.create(owner=self.owner, name="Shop", slug="shop-discount-admin")
        self.path = f"/api/admin/discount-businesses/{self.business.pk}/"

    def test_only_admin_can_change_and_change_is_audited(self):
        seller = APIClient(); seller.force_authenticate(self.owner)
        self.assertEqual(seller.patch(self.path, {"business_type": "store", "exempt": False}, format="json").status_code, 403)
        admin = APIClient(); admin.force_authenticate(self.admin)
        self.assertEqual(admin.patch(self.path, {"business_type": "cafe", "exempt": True}, format="json").status_code, 200)
        self.business.refresh_from_db()
        self.assertEqual(self.business.discount_business_type, "cafe")
        self.assertTrue(self.business.discount_admin_exempt)
        action = AdminAction.objects.get(action="discount_policy_changed")
        self.assertEqual(action.actor, self.admin)
        self.assertEqual(action.metadata["before"]["business_type"], "unknown")
        self.assertEqual(action.metadata["after"]["business_type"], "cafe")
        self.assertEqual(admin.patch(self.path, {"business_type": "invalid", "exempt": False}, format="json").status_code, 400)

    def test_seller_business_api_cannot_set_exemption(self):
        seller = APIClient(); seller.force_authenticate(self.owner)
        seller.patch(f"/api/businesses/{self.business.pk}/", {"discount_business_type": "store", "discount_admin_exempt": True}, format="json")
        self.business.refresh_from_db()
        self.assertEqual(self.business.discount_business_type, "unknown")
        self.assertFalse(self.business.discount_admin_exempt)
