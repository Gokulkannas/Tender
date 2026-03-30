from django.urls import path
from my_bids.models import Bid
from my_bids.all_bid.view import all_bid

urlpatterns = [
    path('all-bid/', all_bid, name='all-bid'),
]
