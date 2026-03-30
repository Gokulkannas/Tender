from django.db import models, transaction
from django.contrib.auth.models import (
    AbstractBaseUser,
    PermissionsMixin,
    BaseUserManager,
    # User,
)
import uuid
from django.contrib.auth.hashers import make_password
from datetime import timedelta


class UserManager(BaseUserManager):

    def create_user(
        self,
        email,
        password=None,
        full_name="",
        employee_id="",
        role="",
        **extra_fields,
    ):
        if not email:
            raise ValueError("Email is required")

        email = self.normalize_email(email)

        user = self.model(
            email=email,
            full_name=full_name,
            employee_id=employee_id,
            role=role,
            **extra_fields,
        )

        # THIS is the correct way
        if password:
            user.set_password(password)  # <-- Hashes properly

        user.save(using=self._db)
        return user

    def create_superuser(
        self,
        email,
        password,
        full_name="Super Admin",
        employee_id="0000",
        **extra_fields,
    ):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)

        return self.create_user(
            email, password, full_name, employee_id, role="SUPERADMIN", **extra_fields
        )


class User(AbstractBaseUser, PermissionsMixin):

    class Role(models.TextChoices):
        SUPERADMIN = "SUPERADMIN", "Super Admin"
        ADMIN = "ADMIN", "Admin"
        USER = "USER", "User"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=255)
    employee_id = models.CharField(max_length=50)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.USER)

    # OTP fields
    otp_hash = models.CharField(max_length=128, blank=True, null=True)
    otp_expiry = models.DateTimeField(blank=True, null=True)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    last_logout = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name", "employee_id"]

    objects = UserManager()

    def __str__(self):
        return f"{self.email} ({self.role})"


class Bid(models.Model):
    # Basic tender fields
    sno = models.IntegerField(null=True, blank=True)
    tender_id = models.CharField(max_length=255, blank=True)  # Tender id (string)
    title = models.CharField(max_length=255, blank=True)  # optional title
    category = models.CharField(max_length=255, blank=True)
    item_description = models.TextField(blank=True)
    published_date = models.DateField(null=True, blank=True)
    user_name = models.CharField(max_length=255, blank=True)
    user_id = models.CharField(max_length=255, blank=True)

    # Prebid
    prebid_mandatory = models.BooleanField(default=False)
    prebid_datetime = models.DateTimeField(null=True, blank=True)

    # Financials
    estimated_value = models.DecimalField(
        max_digits=14, decimal_places=2, null=True, blank=True
    )
    turnover_criteria = models.CharField(max_length=255, blank=True)
    emd_fee = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    emd_exemption = models.CharField(max_length=255, blank=True)
    tender_fee = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    tender_fee_exemption = models.CharField(max_length=255, blank=True)
    tender_budget = models.DecimalField(
        max_digits=14, decimal_places=2, null=True, blank=True
    )

    # Logistic / misc
    location = models.CharField(max_length=255, blank=True)
    corrigendum = models.TextField(blank=True)
    corrigendum_date = models.DateField(null=True, blank=True)
    ra_enabled = models.CharField(max_length=255, blank=True)
    documents_link = models.TextField(blank=True)
    attachments = models.TextField(
        blank=True
    )  # Could be JSON or comma-separated filenames
    attachments_name = models.TextField(blank=True)

    # Status / audit
    edited_by = models.CharField(max_length=255, blank=True)
    edited_datetime = models.DateTimeField(null=True, blank=True)
    remarks = models.TextField(blank=True)
    status = models.CharField(max_length=100, blank=True)
    remarks1 = models.TextField(blank=True) #doability remarks
    remarks2 = models.TextField(blank=True, null=True) #technically doable remarks
    remarks3 = models.TextField(blank=True, null=True) #Submission remarks


    # Tender specific numeric fields
    qty = models.IntegerField(null=True, blank=True)
    state = models.CharField(max_length=255, blank=True)
    doability = models.BooleanField(null=True, blank=True)
    submission_deadline = models.DateTimeField(null=True, blank=True)
    ra_no = models.IntegerField(null=True, blank=True)
    date_of_submission = models.DateField(null=True, blank=True)
    tender_authority = models.CharField(max_length=255, blank=True)
    is_draft = models.BooleanField(default=False)
    technically_doable = models.BooleanField(null=True, blank=True)


    clarification = models.TextField(blank=True)
    l1_quoted_price = models.DecimalField(
        max_digits=14, decimal_places=2, null=True, blank=True
    )
    l1_qualifier = models.CharField(max_length=255, blank=True)
    quoted_price = models.DecimalField(
        max_digits=14, decimal_places=2, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    time_spent_hours = models.DecimalField(max_digits=20, decimal_places=2, default=0)

    class Meta:
        ordering = ["-created_at"]

    # @property
    # def time_spent_hours(self):
    #     if self.created_at and self.updated_at:
    #         delta = self.updated_at - self.created_at
    #         return round(timedelta.total_seconds(delta) / 3600, 2)
    #     return 0
    
    def save(self, *args, **kwargs):
        if not self.sno:
            with transaction.atomic():
                last = Bid.objects.select_for_update().aggregate(models.Max("sno"))[
                    "sno__max"
                ]
                if self.is_draft == False:
                    self.sno = last + 1
                else:
                    self.sno = None

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.tender_id} - {self.title or ''}"


class Keywords(models.Model):
    id = models.AutoField(primary_key=True)
    keywords = models.TextField(blank=True)

    def __str__(self):
        return f"Keywords {self.id}"


class CompanyDetails(models.Model):
    company_name = models.CharField(max_length=255)
    company_email = models.EmailField(max_length=255)
    mobile_number = models.BigIntegerField()
    address = models.TextField()
    no_of_employees = models.IntegerField()
    date_of_establish = models.DateField()
    website = models.CharField(max_length=255)
    pan_card = models.CharField(max_length=20)
    gst_number = models.CharField(max_length=20)
    ifsc_code = models.CharField(max_length=20)
    certification_number = models.CharField(max_length=50)
    bank_account_number = models.BigIntegerField()
    registration_type = models.CharField(max_length=100)
    remarks = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.company_name

#Folder table
class Folder(models.Model):
    folder_name = models.CharField(max_length=255)
    created_by = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    updated_by = models.CharField(max_length=100, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.folder_name


# documents table
class Document(models.Model):
    folder = models.ForeignKey(
        Folder,
        on_delete=models.CASCADE,
        related_name="documents"
    )
    name = models.CharField(max_length=255)
    file = models.FileField(upload_to="documents/")
    file_type = models.CharField(max_length=20)
    uploaded_by = models.CharField(max_length=100)
    upload_date = models.DateField(auto_now_add=True)
    sno = models.IntegerField(null=True, blank=True)

    def save(self, *args, **kwargs):
        if not self.sno:
            with transaction.atomic():
                last = Document.objects.select_for_update().aggregate(
                    models.Max("sno")
                )["sno__max"]
                self.sno = (last or 0) + 1
        super().save(*args, **kwargs)



class BidEventLog(models.Model):
    EVENT_CHOICES = [
        ("CREATED", "Created"),
        ("EDITED", "Edited"),
        ("DOABILITY", "Doability Changed"),
        ("STATUS", "Status Changed"),
    ]

    tender_id = models.CharField(max_length=255)
    bid = models.ForeignKey(
        "Bid",
        on_delete=models.CASCADE,
        related_name="event_logs"
    )

    event_type = models.CharField(
        max_length=20,
        choices=EVENT_CHOICES
    )

    description = models.TextField(blank=True)

    performed_by = models.CharField(max_length=255)
    performed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["performed_at"]

