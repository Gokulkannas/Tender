from django.urls import path
from .views import get_bid, update_bid

urlpatterns = [
    path("<int:pk>/", get_bid),
    path("<int:pk>/update/", update_bid),
]
