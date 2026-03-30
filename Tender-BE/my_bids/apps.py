from django.apps import AppConfig


class MyBidsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'my_bids'

    def ready(self):
        import my_bids.signals