from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('accounts', '0004_alter_adminaction_action')]
    operations = [migrations.AddField('user', 'local_backup', models.JSONField(null=True, editable=False))]
