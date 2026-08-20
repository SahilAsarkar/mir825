import sys
import os
import django

# Setup django environment
sys.path.append(r"c:\Users\hansa\Downloads\mir825-master (3)\mir825-master\django_backend")
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "onesmarter_admin.settings")
django.setup()

from api.validation import validate_step_upload

sample_dir = r"c:\Users\hansa\Downloads\mir825-master (3)\mir825-master\sample documents"
test_pdf = os.path.join(sample_dir, "OneSmarter_MutualNDA_Template.pdf")

with open(test_pdf, 'rb') as f:
    buf = f.read()

try:
    res = validate_step_upload(1, buf, "OneSmarter_MutualNDA_Template.pdf")
    print("Result:", res)
except Exception as e:
    import traceback
    traceback.print_exc()
