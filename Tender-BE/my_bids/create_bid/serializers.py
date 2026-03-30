from rest_framework import serializers
from my_bids.models import Bid


class CreateBidSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bid
        fields = "__all__"
