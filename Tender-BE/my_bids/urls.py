from django.urls import path, include
from .views import BidListCreateView, delete_draft
from knox.views import LogoutView, LogoutAllView
from .views import (
    register_view,
    login_view,
    logout_view,
    logout_all_view,
    profile_view,
    list_users,
    delete_user,
    list_bids,
    forgot_password_send_otp,
    verify_otp,
    reset_password,
    edit_user 
)
from my_bids.all_bid.view import all_bids
from my_bids.active_bid.views import activebid, update_bid_status
from my_bids.view_bid.views import view_bid
from my_bids.create_bid.views import create_bid
from my_bids.edit_bid.views import get_bid, update_bid
from my_bids.archive_bid.views import archive_bid, submitted_bid, notsubmitted_bid
from my_bids.dashboard.views import dashboard_stats as dashboard, keywords_view
from my_bids.company.views import get_company, update_company, create_company
from my_bids.views import get_user_by_email
from my_bids.views import save_draft, list_drafts, update_draft, delete_draft
from my_bids.documents.views import get_documents_by_folder, upload_document, list_folders, create_folder,delete_document
from my_bids.views import  reportbid
from my_bids.views import bid_event_log
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("auth/register/", register_view),
    path("auth/login/", login_view),
    path("auth/logout/", logout_view),
    path("auth/logout-all/", logout_all_view),
    path("auth/profile/", profile_view),
    # Role-based examples
    path("users/", list_users),  # Admin + SuperAdmin
    path("users/<uuid:user_id>/delete/", delete_user),  # SuperAdmin only
    # Edit/update a user (PATCH)
    path("users/<uuid:user_id>/edit/", edit_user, name="edit_user"),
     # ResetPassword
    path("auth/forgot-password/", forgot_password_send_otp),
    path("auth/verify-otp/", verify_otp),
    path("auth/reset-password/", reset_password),
    # bids
    path("bids/", list_bids, name="bids"),
    path("all-bids/", all_bids, name="bids"),
    path("active-bid/", activebid, name="bids"),
    path("view/<int:id>/", view_bid, name="view-bid"),
    path("create/", create_bid, name="create-bid"),
    # path("bids/edit/", include("my_bids.edit_bid.urls")),
    path("edit/<int:id>/", get_bid),
    path("edit/<int:id>/update/", update_bid),
    path("archive-bid/", archive_bid, name="archive-bid"),
    path("submitted-bid/", submitted_bid, name="submitted_bid"),
    path("notsubmitted-bid/", notsubmitted_bid, name="notsubmitted_bid"),
    path("status-update/<int:id>/", update_bid_status),
    path("dashboard/", dashboard, name="dashboard_stats"),
    path("keywords/", keywords_view, name="keywords_view"),
    #company
    path("company/<int:id>/", get_company, name="get-company"),
    path("company/create/", create_company, name="create-company"),
    path("company/update/<int:id>/", update_company, name="update-company"),
    path("auth/get-user-by-email/", get_user_by_email),
    path("keywords/<int:id>/", keywords_view, name="keywords_update_delete"),
    path("save-draft/", save_draft),
    path("draft/list/", list_drafts),
    path("draft/<int:id>/", update_draft),
    path("draft/<int:id>/delete/", delete_draft),
    path("doc/upload/", upload_document),
    path("doc/folder/<int:folder_id>/", get_documents_by_folder),
    path("doc/delete/<int:id>/", delete_document),
    path("reportbid/", reportbid, name="reportbid"),
    path("event-log/<int:id>/", bid_event_log),
    path("folders/", list_folders),
    path("folders/create/", create_folder),
    
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
