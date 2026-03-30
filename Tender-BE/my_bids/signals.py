from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from .models import Bid, BidEventLog,Document,Folder
from django.utils import timezone
from decimal import Decimal

# @receiver(post_save, sender=Bid)
# def bid_event_logger(sender, instance, created, **kwargs):
#     user = instance.edited_by or instance.user_name or "System"
    

#     if created:
#         BidEventLog.objects.create(
#             bid=instance,
#             tender_id=instance.tender_id,
#             event_type="CREATED",
#             performed_by=user,
#             description="Bid created"
#         )
#         return

@receiver(post_save, sender=Bid)
def bid_event_logger(sender, instance, created, **kwargs):
    user = instance.edited_by or instance.user_name or "System"

    if created:
        BidEventLog.objects.create(
            bid=instance,
            tender_id=instance.tender_id,
            event_type="CREATED",
            performed_by=user,
            description="Bid created",
        )
        return

    if getattr(instance, "_status_changed", False):
        BidEventLog.objects.create(
            bid=instance,
            tender_id=instance.tender_id,
            event_type="STATUS",
            performed_by=user,
            description=f"Status updated to {instance.status}",
        )

    if getattr(instance, "_doability_changed", False):
        BidEventLog.objects.create(
            bid=instance,
            tender_id=instance.tender_id,
            event_type="DOABILITY",
            performed_by=user,
            description="Doability updated",
        )

    #  Do not log autosave (draft updates)
    if instance.is_draft:
        return

    if getattr(instance, "_changed_fields", []):
        BidEventLog.objects.create(
            bid=instance,
            tender_id=instance.tender_id,
            event_type="EDITED",
            performed_by=user,
            description=", ".join(instance._changed_fields),
        )



@receiver(pre_save, sender=Bid)
def track_important_field_changes(sender, instance, **kwargs):
    if not instance.pk:
        instance._changed_fields = []
        instance._status_changed = False
        instance._doability_changed = False
        return

    old = Bid.objects.get(pk=instance.pk)

    instance._status_changed = old.status != instance.status
    instance._doability_changed = old.doability != instance.doability

    TRACKED_FIELDS = {"tender_id": "Tender ID",   
    "qty": "Qty",
    "corrigendum": "Corrigendum",
    "tender_fee": "Tender Fee",
    "emd_fee": "EMD Fee",
    "submission_deadline": "Submission Deadline",
    "estimated_value": "Estimated Value",
    "remarks": "Remarks",
    "category": "Category",
    "state": "State",
    "l1_qualifier": "L1 Qualifier",
    "l1_quoted_price": "L1 Quoted Price",
    "published_date": "Published Date",
    "tender_budget": "Tender Budget",
    "clarification": "Clarification",
    "corrigendum_date": "Corrigendum Date",
    "item_description": "Item Description",
    "emd_exemption" :"EMD Exemption",
    "estimated_value": "Estimated Value",
    "prebid_datetime": "Prebid DateTime",
    "location": "Location",
    "state": "State",
    "tender_fee_exemption": "Tender Fee Exemption",
    "turnover_criteria": "Turnover Criteria",
    }

    instance._changed_fields = [
        label
        for field, label in TRACKED_FIELDS.items()
        if getattr(old, field, None) != getattr(instance, field, None)
    ]

@receiver(post_save, sender=Bid)
def update_time_spent(sender, instance, created, **kwargs):
    """
    Update time_spent_hours until bid is submitted or archived.
    After that, freeze the value.
    """

    # Prevent infinite recursion
    if getattr(instance, "_updating_time_spent", False):
        return

    # If no timestamps, skip
    if not instance.created_at:
        return

    FINAL_STATUSES = {"submitted", "archive"}

    #  STOP counting once final
    if instance.status in FINAL_STATUSES:
        # If already frozen, do nothing
        if instance.time_spent_hours is not None:
            return

        end_time = instance.updated_at or timezone.now()
    else:
        # Still active → keep updating
        end_time = timezone.now()

    diff = end_time - instance.created_at
    hours = Decimal(diff.total_seconds()) / Decimal(3600*24)

    instance._updating_time_spent = True

    Bid.objects.filter(pk=instance.pk).update(
        time_spent_hours=round(hours, 2)
    )

@receiver(post_save, sender=Document)
def update_folder_on_document_upload(sender, instance, created, **kwargs):
    """
    Whenever a document is uploaded,
    update the parent folder's updated_by and updated_at
    """

    if not created:
        return  # only act on NEW uploads

    folder = instance.folder

    folder.updated_by = instance.uploaded_by
    folder.updated_at = timezone.now()

    folder.save(update_fields=["updated_by", "updated_at"])




# @receiver(pre_save, sender=Bid)
# def track_important_field_changes(sender, instance,  **kwargs):
#     user = instance.edited_by or instance.user_name or "System"

   
    
#     try:
#         old = Bid.objects.get(pk=instance.pk)
#         instance._status_changed = old.status != instance.status
#         instance._doability_changed = old.doability != instance.doability
        
     
#     except Bid.DoesNotExist:
#         instance._status_changed = True
#         instance._doability_changed = True
     


#     # Status change
#     if instance._status_changed:
#         BidEventLog.objects.create(
#             bid=instance,
#             tender_id=instance.tender_id,
#             event_type="STATUS",
#             performed_by=user,
#             description=f"Status updated to {instance.status}"
#         )

#     # Doability change
#     if instance._doability_changed:
#         BidEventLog.objects.create(
#             bid=instance,
#             tender_id=instance.tender_id,
#             event_type="DOABILITY",
#             performed_by=user,
#             description="Doability updated"
#         )

#         # Generic edit

#     TRACKED_FIELDS = {
#     "tender_id": "Tender ID",   
#     "qty": "Qty",
#     "corrigendum": "Corrigendum",
#     "tender_fee": "Tender Fee",
#     "emd_fee": "EMD Fee",
#     "submission_deadline": "Submission Deadline",
#     "estimated_value": "Estimated Value",
#     "remarks": "Remarks",
#     "category": "Category",
#     "state": "State",
#     "l1_qualifier": "L1 Qualifier",
#     "l1_quoted_price": "L1 Quoted Price",
#     "published_date": "Published Date",
#     "tender_budget": "Tender Budget",
#     "clarification": "Clarification",
#     "corrigendum_date": "Corrigendum Date",
#     "item_description": "Item Description",
#     "emd_exemption" :"EMD Exemption",
#     "estimated_value": "Estimated Value",
#     "prebid_datetime": "Prebid DateTime",
#     "location": "Location",
#     "state": "State",
#     "tender_fee_exemption": "Tender Fee Exemption",
#     "turnover_criteria": "Turnover Criteria",
    
# }  

#     changed_fields = []

#     for field, label in TRACKED_FIELDS.items():
#         old_val = getattr(old, field, None)
#         new_val = getattr(instance, field, None)

#         if old_val != new_val:
#             changed_fields.append(label)


#     if changed_fields:
#         BidEventLog.objects.create(
#             bid=instance,
#             tender_id=instance.tender_id,
#             event_type="EDITED",
#             performed_by=user,
#             description= " " + ", ".join(changed_fields)
#         )


