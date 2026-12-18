from io import BytesIO
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase
from PIL import Image
from .serializers import ProductSerializer


class ImageTests(SimpleTestCase):
    def valid(self, filename, extra=0):
        data = BytesIO()
        Image.new('RGB', (4, 4)).save(data, 'PNG')
        file = SimpleUploadedFile(filename, data.getvalue()+bytes(extra), 'image/png')
        return ProductSerializer(data={'image': file}, partial=True).is_valid()

    def test_image(self):
        self.assertTrue(self.valid('item.png'))

    def test_mismatch(self):
        self.assertFalse(self.valid('item.jpg'))

    def test_limit(self):
        self.assertFalse(self.valid('item.png', 5*1024*1024))
