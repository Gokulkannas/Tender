from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from my_bids.models import Bid
from my_bids.serializers import BidSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def view_bid(request, id=None):
    
    bid = get_object_or_404(Bid, id=id)
    serializer = BidSerializer(bid)
    return Response(serializer.data)
