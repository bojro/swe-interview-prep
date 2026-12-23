from django.urls import path

from . import views

urlpatterns = [
    path("accounts/", views.create_account),
    path("accounts/<int:account_id>/", views.get_account),
    path("accounts/<int:account_id>/fund/", views.fund_account),
    path("accounts/<int:account_id>/reset-code/", views.issue_reset_code),
    path("accounts/<int:account_id>/reset/", views.redeem_reset_code),
    path("parcels/", views.parcels),
    path("parcels/<int:parcel_id>/", views.get_parcel),
    path("parcels/<int:parcel_id>/ship/", views.ship_parcel),
]
