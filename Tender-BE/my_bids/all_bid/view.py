from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from ..models import Bid
from .serializers import BidSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def all_bids(request):
    bids = Bid.objects.filter(is_draft=False, doability__isnull=True).order_by('id')


    # bids = Bid.objects.all().order_by('id')   # fetch all
    serializer = BidSerializer(bids, many=True)
    return Response(serializer.data)
