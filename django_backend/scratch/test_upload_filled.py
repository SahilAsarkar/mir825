import sys
import os
import django

sys.path.append(r"c:\Users\hansa\Downloads\mir825-master (3)\mir825-master\django_backend")
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "onesmarter_admin.settings")
django.setup()

from api.validation import validate_step_upload
import PyPDF2
from reportlab.pdfgen import canvas
import io

packet = io.BytesIO()
can = canvas.Canvas(packet)
can.drawString(10, 100, "This is a filled Mutual NDA. The client name is Hansavahini.")
can.save()
packet.seek(0)
buf = packet.read()

try:
    res = validate_step_upload(1, buf, "OneSmarter_MutualNDA_FILLED_FOR_TESTING.pdf")
    print("Result:", res)
except Exception as e:
    import traceback
    traceback.print_exc()
