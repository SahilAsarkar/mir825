import sys, os, django, re
sys.path.append(r"c:\Users\hansa\Downloads\mir825-master (3)\mir825-master\django_backend")
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "onesmarter_admin.settings")
django.setup()

from django.contrib.auth import get_user_model
User = get_user_model()
from rest_framework.test import APIRequestFactory
from api.views import StepUploadView
from api.models import Client
import copy

user, _ = User.objects.get_or_create(email='admin@onesmarter.com')
Client.objects.get_or_create(id='abchp', defaults={'name':'ABC Health Plan'})

sample_dir = r"c:\Users\hansa\Downloads\mir825-master (3)\mir825-master\sample documents"
test_pdf = os.path.join(sample_dir, 'OneSmarter_MutualNDA_Template.pdf')
with open(test_pdf, 'rb') as f:
    buf = f.read()

# I will monkey patch TOKEN_RE temporarily to bypass placeholder check
import api.validation
original_finditer = api.validation.TOKEN_RE.finditer
api.validation.TOKEN_RE.finditer = lambda x: iter([]) 

factory = APIRequestFactory()
request = factory.post('/api/clients/abchp/steps/1/upload', buf, content_type='application/octet-stream', HTTP_X_FILENAME='OneSmarter_MutualNDA_FILLED_FOR_TESTING.pdf')
request.user = user
view = StepUploadView.as_view()
response = view(request, client_id='abchp', step_key='1')
print('Status:', getattr(response, 'status_code', 'Unknown'))
print('Data:', getattr(response, 'data', 'None'))

# restore
api.validation.TOKEN_RE.finditer = original_finditer
