from django.db import migrations


def add_terms(apps, schema_editor):
    AgreementVersion = apps.get_model('commerce', 'AgreementVersion')
    AgreementVersion.objects.get_or_create(
        kind='club', version='JL-2026-02', defaults={'body': (
            'باشگاه خرید حضوری جم لایف: اسکن یا درخواست و صدور کد به‌تنهایی خرید نیست. '
            'فروشنده باید پیش از تأیید، حضور مشتری و پرداخت را بررسی کند؛ کد کوتاه‌عمر و '
            'مخصوص همان فروشگاه است. اشتراک فروشنده پولی است و مشتری برای دریافت کد '
            'به اشتراک نیاز ندارد. این متن نمونه است و پیش از عرضه باید بررسی حقوقی شود.'
        )}
    )


class Migration(migrations.Migration):
    dependencies = [('commerce', '0009_inpersonpurchase_inperson_cooldown_lookup')]
    operations = [migrations.RunPython(add_terms, migrations.RunPython.noop)]
