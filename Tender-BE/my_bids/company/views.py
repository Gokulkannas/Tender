from rest_framework.response import Response
from rest_framework.decorators import api_view
from rest_framework import status
from ..models import CompanyDetails
from  my_bids.company.serilizers import CompanySerializer

@api_view(["GET"])
def get_company(request, id):
    try:
        company = CompanyDetails.objects.get(id=id)
        serializer = CompanySerializer(company)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except CompanyDetails.DoesNotExist:
        return Response({"error": "Company not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["PATCH"])
def update_company(request, id):
    try:
        company = CompanyDetails.objects.get(id=id)
    except CompanyDetails.DoesNotExist:
        return Response({"error": "Company not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = CompanySerializer(company, data=request.data, partial=True)

    if serializer.is_valid():
        serializer.save(edited_by="Admin")  # you can change this
        return Response(serializer.data, status=status.HTTP_200_OK)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(["POST"])
def create_company(request):
    serializer = CompanySerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
