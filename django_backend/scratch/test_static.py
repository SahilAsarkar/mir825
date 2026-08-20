import sys
import os
import django
import re

sys.path.append(r"c:\Users\hansa\Downloads\mir825-master (3)\mir825-master\django_backend")
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "onesmarter_admin.settings")
django.setup()

from api.validation import validate_template_structural_integrity, TOKEN_RE, extract_pdf_lines

# Read the template
sample_dir = r"c:\Users\hansa\Downloads\mir825-master (3)\mir825-master\sample documents"
test_pdf = os.path.join(sample_dir, "OneSmarter_MutualNDA_Template.pdf")

with open(test_pdf, 'rb') as f:
    tmpl_bytes = f.read()

tmpl_lines = extract_pdf_lines(tmpl_bytes)
full_tmpl_text = "".join(tmpl_lines)
# Create a fake clean_up_text by replacing placeholders with 'filleddata'
fake_up_text = re.sub(r"\{\{[A-Z0-9_]+\}\}", "filleddata", full_tmpl_text)
clean_up_text = re.sub(r'[^a-zA-Z0-9]', '', fake_up_text).lower()

static_blocks = re.split(r"\{\{[A-Z0-9_]+\}\}", full_tmpl_text)
print(f"Num static blocks: {len(static_blocks)}")

search_idx = 0
for block in static_blocks:
    clean_block = re.sub(r'[^a-zA-Z0-9]', '', block).lower()
    if len(clean_block) > 15:
        found_idx = clean_up_text.find(clean_block, search_idx)
        print(f"Checking block (len {len(clean_block)}): '{clean_block[:20]}...' -> Found at {found_idx}")
        if found_idx == -1:
            print(f"Validation failed on block: {block.strip()[:60]}")
            break
        search_idx = found_idx + len(clean_block)
print("Done")
