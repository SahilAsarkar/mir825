import sys, os, django, io, pyx12.params, pyx12.x12n_document
sys.path.append(r"c:\Users\hansa\Downloads\mir825-master (3)\mir825-master\django_backend")
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "onesmarter_admin.settings")
django.setup()

file_path = r"c:\Users\hansa\Downloads\mir825-master (3)\mir825-master\sample documents\CLM_PAYP_20260807_070315 (2).x12"
with open(file_path, "r", encoding="utf-8") as f:
    edi_text = f.read()

src_val = io.StringIO(edi_text)
param = pyx12.params.params()
        
old_stdout = sys.stdout
old_stderr = sys.stderr
captured_output = io.StringIO()
sys.stdout = captured_output
sys.stderr = captured_output

is_valid_doc = False
try:
    is_valid_doc = pyx12.x12n_document.x12n_document(param, src_val, None, None)
except Exception as val_err:
    pass
finally:
    sys.stdout = old_stdout
    sys.stderr = old_stderr

output_str = captured_output.getvalue().strip()
print("IS_VALID_DOC:", is_valid_doc)
print("OUTPUT:")
print(output_str)
