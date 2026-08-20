import sys, os, django
sys.path.append(r"c:\Users\hansa\Downloads\mir825-master (3)\mir825-master\django_backend")
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "onesmarter_admin.settings")
django.setup()

from django.contrib.auth.models import User
from rest_framework.test import APIRequestFactory
from api.views import StepUploadView
from api.models import Client

user, _ = User.objects.get_or_create(username='admin')
Client.objects.get_or_create(id='abchp', defaults={'name':'ABC Health Plan'})

factory = APIRequestFactory()
request = factory.post('/api/clients/abchp/steps/1/upload', b"%PDF-1.4", content_type='application/octet-stream', HTTP_X_FILENAME="OneSmarter_MutualNDA_FILLED_FOR_TESTING.pdf")
request.user = user

view = StepUploadView.as_view()

try:
    response = view(request, client_id='abchp', step_key='1')
    print("Response Status:", response.status_code)
    print("Response Data:", response.data)
except Exception as e:
    import traceback
    traceback.print_exc()
