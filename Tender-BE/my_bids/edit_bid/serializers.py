from rest_framework import serializers
from my_bids.models import Bid

class EditBidSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bid
        fields = "__all__"   # expose all fields for editing
