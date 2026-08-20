from django.urls import path
from .views import api_convert, api_validate, download_mir, api_get_file_content, api_download_archive_zip
from edi835.views import api_sftp_connect, api_start_batch_conversion

from accounts.views import api_login

urlpatterns = [
    path("api/auth/login/", api_login, name="api_auth_login_direct_slash"),
    path("api/auth/login", api_login, name="api_auth_login_direct"),
    path("api/login/", api_login, name="api_login_direct_slash"),
    path("api/login", api_login, name="api_login_direct"),
    path("api/convert/", api_convert, name="api_convert"),
    path("api/validate/", api_validate, name="api_validate"),
    path("api/start-batch-conversion/", api_start_batch_conversion, name="api_start_batch_conversion"),
    path("api/download/", download_mir, name="download_mir"),
    path("api/download-zip/", api_download_archive_zip, name="api_download_archive_zip"),
    path("api/file-content/<str:file_id>/", api_get_file_content, name="api_get_file_content"),
    path("api/sftp/connect", api_sftp_connect, name="api_sftp_connect_root_direct"),
    path("api/sftp/connect/", api_sftp_connect, name="api_sftp_connect_direct"),
]

