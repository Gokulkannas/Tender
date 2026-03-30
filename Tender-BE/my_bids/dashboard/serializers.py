from rest_framework import serializers
from my_bids.models import Bid, Keywords

class DashboardSerializer(serializers.Serializer):
    total_bids = serializers.IntegerField()
    active_bids = serializers.IntegerField()
    archive_bids = serializers.IntegerField()
    submitted_bids = serializers.IntegerField()
    not_submitted_bids = serializers.IntegerField()
    not_relevant_bids = serializers.IntegerField()
    technically_not_possible_bids = serializers.IntegerField()



class KeywordSerializer(serializers.ModelSerializer):
    class Meta:
        model = Keywords
        fields = "__all__"
