from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import Bid, User
from rest_framework import serializers


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "full_name", "employee_id", "role")


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ("email", "password", "full_name", "employee_id", "role")

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, attrs):
        email = attrs.get("email")
        password = attrs.get("password")

        user = authenticate(
            request=self.context.get("request"), email=email, password=password
        )

        if not user:
            raise serializers.ValidationError("Invalid credentials")

        attrs["user"] = user
        return attrs


class BidSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bid
        fields = "__all__"
        read_only_fields = ["user"]

from rest_framework import serializers
from .models import BidEventLog

class BidEventLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = BidEventLog
        fields = [
            "id",
            "bid",
            "tender_id",
            "event_type",
            "description",
            "performed_by",
            "performed_at"
        ]
