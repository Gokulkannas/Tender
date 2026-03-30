from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status as drf_status
from my_bids.models import Bid
from .serializers import ActiveBidSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def activebid(request):
    # Return only bids where doability = YES (boolean True)
    bids = Bid.objects.filter(doability=True).order_by('id')
    serializer = ActiveBidSerializer(bids, many=True)
    return Response(serializer.data)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_bid_status(request, id):
    try:
        bid = Bid.objects.get(id=id)
    except Bid.DoesNotExist:
        return Response(
            {"error": "Bid not found"},
            status=drf_status.HTTP_404_NOT_FOUND
        )

    new_status = request.data.get("submission_status")
    new_remarks = request.data.get("remarks")

    if new_status not in ["submitted", "notsubmitted"]:
        return Response(
            {"error": "Invalid status"},
            status=drf_status.HTTP_400_BAD_REQUEST
        )


    # Update field
    bid.remarks = new_remarks
    bid.status = new_status
    bid.save()

    serializer = ActiveBidSerializer(bid)
    return Response(serializer.data, status=drf_status.HTTP_200_OK)