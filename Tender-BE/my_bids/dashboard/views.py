from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from my_bids.models import Bid
from my_bids.dashboard.serializers import DashboardSerializer, KeywordSerializer
from my_bids.models import Document
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """
    Dashboard Count Summary
    """

    total_bids = Bid.objects.filter(is_draft=False).count()
    active_bids = Bid.objects.filter(doability=True).count()
    archive_bids = Bid.objects.filter(doability=False).count()
    submitted_bids = Bid.objects.filter(status="submitted").count()
    not_submitted_bids = Bid.objects.filter(status="notsubmitted").count()
    not_relevant_bids = Bid.objects.filter(status="not relevant").count()
    technically_not_possible_bids = Bid.objects.filter(status="technically not possible").count()
    beyond_deadline_bids = Bid.objects.filter(status="Beyond Deadline").count()
    submission_constraints_bids = Bid.objects.filter(status="Submission Constraints").count()
    technically_not_feasible_bids = Bid.objects.filter(status="Technically not Feasible").count()
    technically_not_doable_bids = Bid.objects.filter(status="Technically not Doable").count()
    list_drafts = Bid.objects.filter(is_draft=True).count()
    documents = Document.objects.count()

    return Response({
        "total_bids": total_bids,
        "active_bids": active_bids,
        "archive_bids": archive_bids,
        "submitted_bids": submitted_bids,
        "not_submitted_bids": not_submitted_bids,
        "not_relevant_bids": not_relevant_bids,
        "technically_not_possible_bids": technically_not_possible_bids,
        "beyond_deadline_bids": beyond_deadline_bids,
        "submission_constraints_bids": submission_constraints_bids,
        "technically_not_feasible_bids": technically_not_feasible_bids,
        "technically_not_doable_bids": technically_not_doable_bids,
        "list_drafts": list_drafts,
        "documents": documents,
    })


from my_bids.models import Keywords

@api_view(["GET", "POST","PUT","DELETE","PATCH"])
@permission_classes([IsAuthenticated])
def keywords_view(request, id=None):

    if request.method == "GET":
        # Return only the latest keywords row
        obj = Keywords.objects.all()
        # return Response({
        #     "id": obj.id if obj else None,
        #     "keywords": obj.keywords if obj else ""
        # }, many=True)

        serializer = KeywordSerializer(obj, many=True)
        return Response(serializer.data)


    if request.method == "POST":
        kw = request.data.get("keywords", "")
        obj = Keywords.objects.create(keywords=kw)
        return Response({"message": "Saved", "id": obj.id})
     
    if request.method in ["PUT","PATCH"]:
        if id:
            # kw_id = id
            kw_text = request.data.get("keywords", "")
            try:
                obj = Keywords.objects.get(id=id)
                obj.keywords = kw_text
                obj.save()
                return Response({"message": "Updated"})
            except Keywords.DoesNotExist:
                return Response({"message": "Keyword not found"}, status=404)
        else:
            return Response({"message": "ID is required for update"}, status=400)
        
    if request.method == "DELETE":
        if id:
            # kw_id = id
            # kw_id = request.data.get("id")
            try:
                obj = Keywords.objects.get(id=id)
                obj.delete()
                return Response({"message": "Deleted"})
            except Keywords.DoesNotExist:
                return Response({"message": "Keyword not found"}, status=404)
        else:
            return Response({"message": "ID is required for deletion"}, status=400)