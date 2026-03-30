from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from my_bids.models import Bid
from my_bids.serializers import BidSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def archive_bid(request):
    # Only fetch bids where doability = False
    archived = Bid.objects.filter(doability=False).order_by('id')

    serializer = BidSerializer(archived, many=True)
    return Response(serializer.data)



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def submitted_bid(request):
    # Only fetch bids where doability = False
    submitted = Bid.objects.filter(doability=True, status = "submitted").order_by('id')

    serializer = BidSerializer(submitted, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def notsubmitted_bid(request):
    # Only fetch bids where doability = False
    submitted = Bid.objects.filter(doability=True, status = "notsubmitted").order_by('id')

    serializer = BidSerializer(submitted, many=True)
    return Response(serializer.data)

