from django.urls import path
from active_bid import views

urlpatterns = [
    path("active_bid/", views.ActiveBidList.as_view(), name="active_bid"),
]
