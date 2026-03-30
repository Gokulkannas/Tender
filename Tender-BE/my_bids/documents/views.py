from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from ..models import Document,Folder
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .serializers import DocumentSerializer,FolderSerializer

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_documents_by_folder(request, folder_id):
    docs = Document.objects.filter(folder_id=folder_id).order_by("sno")
    return Response(DocumentSerializer(docs, many=True).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def upload_document(request):
    file = request.FILES.get("file")
    name = request.POST.get("name")
    uploaded_by = request.POST.get("uploaded_by")
    folder_id = request.POST.get("folder_id")  #  comes from frontend

    if not folder_id:
        return Response(
            {"error": "folder_id is required"},
            status=400
        )

    try:
        folder = Folder.objects.get(id=folder_id)
    except Folder.DoesNotExist:
        return Response(
            {"error": "Folder not found"},
            status=404
        )

    doc = Document.objects.create(
        folder=folder,          #  auto mapping here
        name=name,
        file=file,
        file_type=file.name.split(".")[-1],
        uploaded_by=uploaded_by
    )

    return Response(DocumentSerializer(doc).data)

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_document(request, id):
    doc = get_object_or_404(Document, id=id)
    folder = doc.folder

    # delete file from storage
    if doc.file:
        doc.file.delete(save=False)

    doc.delete()

    # update folder with last remaining document info
    last_doc = folder.documents.order_by("-upload_date", "-id").first()

    if last_doc:
        folder.updated_by = last_doc.uploaded_by
        folder.updated_at = timezone.now()
    else:
        folder.updated_by = None
        folder.updated_at = None

    folder.save(update_fields=["updated_by", "updated_at"])

    return Response({"message": "Document deleted successfully"})

# -----------------------------
# GET ALL FOLDERS
# -----------------------------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_folders(request):
    folders = Folder.objects.all().order_by("-created_at")
    serializer = FolderSerializer(folders, many=True)
    return Response(serializer.data)


# -----------------------------
# CREATE FOLDER
# -----------------------------
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_folder(request):
    serializer = FolderSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)