from django.shortcuts import render

from rest_framework.decorators import api_view, permission_classes
from rest_framework import permissions, status
from rest_framework.response import Response
from django.contrib.auth import login
from django.utils import timezone
from django.contrib.auth.hashers import check_password
from .utils import generate_otp, hash_otp, send_otp_email

from knox.models import AuthToken
from knox.views import LogoutView, LogoutAllView

from .serializers import RegisterSerializer, LoginSerializer, UserSerializer
from .permissions import role_required
from .models import User


from knox.views import LoginView as KnoxLoginView
from rest_framework import generics, permissions
from .models import Bid, User
from .serializers import (
    BidSerializer,
    LoginSerializer,
    RegisterSerializer,
    UserSerializer,
)
from django.contrib.auth import login

from .permissions import IsAdmin
from .models import BidEventLog
from .serializers import BidEventLogSerializer
from rest_framework.permissions import IsAuthenticated

@api_view(["POST"])
# @permission_classes([permissions.AllowAny])
@role_required("SUPERADMIN")
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    return Response(
        {"message": "User registered successfully", "user": UserSerializer(user).data},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data, context={"request": request})
    serializer.is_valid(raise_exception=True)

    user = serializer.validated_data["user"]
    login(request, user)

    token = AuthToken.objects.create(user)[1]
    return Response(
        {
            "message": "Login successful",
            "token": token,
            "user": UserSerializer(user).data,
        }
    )


@api_view(["POST"])
def logout_view(request):
    user = request.user
    user.last_logout = timezone.now()
    user.save()
    return LogoutView().post(request)


@api_view(["POST"])
def logout_all_view(request):
    return LogoutAllView().post(request)


@api_view(["GET"])
def profile_view(request):
    user = request.user
    return Response(UserSerializer(user).data)


@api_view(["GET"])
@role_required("ADMIN", "SUPERADMIN")
def list_users(request):
    users = User.objects.all()
    return Response(UserSerializer(users, many=True).data)


@api_view(["DELETE"])
@role_required("SUPERADMIN")
def delete_user(request, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"detail": "User not found"}, status=404)

    user.delete()
    return Response({"message": "User deleted successfully"})


@api_view(["PATCH"])
@role_required("SUPERADMIN")  # Only SUPERADMIN or ADMIN can edit users
def edit_user(request, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"detail": "User not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = UserSerializer(user, data=request.data, partial=True)  # partial=True allows PATCH
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "User updated successfully", "user": serializer.data})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def forgot_password_send_otp(request):
    email = request.data.get("email")

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({"detail": "Email not found"}, status=404)

    otp = generate_otp()
    user.otp_hash = hash_otp(otp)
    user.otp_expiry = timezone.now() + timezone.timedelta(minutes=5)
    user.save()

    send_otp_email(email, otp)

    return Response({"message": "OTP sent successfully"})


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def verify_otp(request):
    email = request.data.get("email")
    otp = request.data.get("otp")

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({"detail": "Invalid request"}, status=400)

    if not user.otp_expiry or user.otp_expiry < timezone.now():
        return Response({"detail": "OTP expired"}, status=400)

    if not check_password(otp, user.otp_hash):
        return Response({"detail": "Invalid OTP"}, status=400)

    return Response({"message": "OTP verified"})


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def reset_password(request):
    email = request.data.get("email")
    otp = request.data.get("otp")
    new_password = request.data.get("new_password")

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({"detail": "Invalid request"}, status=400)

    if not check_password(otp, user.otp_hash):
        return Response({"detail": "Invalid OTP"}, status=400)

    user.set_password(new_password)
    user.otp_hash = None
    user.otp_expiry = None
    user.save()

    return Response({"message": "Password reset successful"})


class BidListCreateView(generics.ListCreateAPIView):
    serializer_class = BidSerializer
    # permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Bid.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


@api_view(["GET", "POST", "PUT", "PATCH", "DELETE"])
def list_bids(request):
    bids = Bid.objects.all()
    return Response(BidSerializer(bids, many=True).data)

@api_view(['GET'])
def get_user_by_email(request):
    email = request.GET.get('email')
    
    try:
        user = User.objects.get(email=email)
        return Response({
            "email": user.email,
            "full_name": user.full_name,
            "employee_id": user.employee_id,
            "role": user.role
        })
    except User.DoesNotExist:
        return Response({"detail": "User not found"}, status=404)
    

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def save_draft(request):
    data = request.data.copy()
    data["is_draft"] = True  # Mark as draft

    serializer = BidSerializer(data=data)

    # For draft, skip mandatory field validation
    serializer.is_valid(raise_exception=False)

    # save even partial data
    bid = Bid.objects.create(**serializer.initial_data)

    return Response({"message": "Draft saved", "id": bid.id}, status=201)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_drafts(request):
    drafts = Bid.objects.filter(is_draft=True).order_by("created_at")
    serializer = BidSerializer(drafts, many=True)
    return Response(serializer.data)


@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def update_draft(request, id):
    try:
        bid = Bid.objects.get(id=id, is_draft=True)
    except Bid.DoesNotExist:
        return Response({"error": "Draft not found"}, status=404)

    for key, value in request.data.items():
        setattr(bid, key, value)

    bid.save()
    return Response({"message": "Draft Updated!"})



@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_draft(request, id):
    try:
        bid = Bid.objects.get(id=id, is_draft=True)
        bid.delete()
        return Response({"message": "Draft deleted"})
    except Bid.DoesNotExist:
        return Response({"error": "Draft not found"}, status=404)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def reportbid(request):
    bids = Bid.objects.filter(is_draft=False, doability__isnull=False).order_by('id')


    # bids = Bid.objects.filter(is_draft=False).order_by('id')   # fetch all
    serializer = BidSerializer(bids, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def bid_event_log(request, id):
    logs = BidEventLog.objects.filter(bid=id)
    serializer = BidEventLogSerializer(logs, many=True)
    return Response(serializer.data)
