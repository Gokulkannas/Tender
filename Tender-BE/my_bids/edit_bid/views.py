from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from my_bids.models import Bid
from .serializers import EditBidSerializer


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_bid(request, id):
    try:
        bid = Bid.objects.get(id=id)
    except Bid.DoesNotExist:
        return Response({"error": "Bid not found"}, status=404)

    serializer = EditBidSerializer(bid)
    return Response(serializer.data)


@api_view(["PUT", "PATCH"])
@permission_classes([IsAuthenticated])
def update_bid(request, id):
    try:
        bid = Bid.objects.get(id=id)
    except Bid.DoesNotExist:
        return Response({"error": "Bid not found"}, status=404)

    serializer = EditBidSerializer(bid, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Bid updated successfully", "data": serializer.data})

    return Response(serializer.errors, status=400)
