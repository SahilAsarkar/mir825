"""
PyX12 EDI 835 Validation Engine Service
100% PyX12 library validation integration.
Runs entirely locally using open-source PyX12 library.
"""

import io
import sys
import json
import logging
import pyx12.params
import pyx12.x12file
import pyx12.x12n_document

logger = logging.getLogger(__name__)

class PyX12Validator:

    def validate(self, edi_text):
        """
        Validate EDI 835 file content using PyX12 library.
        Passes raw EDI text directly to PyX12 without manual splitting or segment counting.
        """
        if edi_text:
            edi_text = edi_text.lstrip("\ufeff").strip()

        if not edi_text:
            return {
                "valid": False,
                "validator_engine": "Validated using PyX12",
                "status_message": "The provided EDI file is empty.",
                "total_segments": 0,
                "claims": 0,
                "errors": [{
                    "line": 0,
                    "segment": "FILE",
                    "element": None,
                    "severity": "error",
                    "code": "EMPTY_FILE",
                    "message": "The provided EDI file is empty."
                }],
                "warnings": [],
                "segment_summary": {}
            }

        # 1. Read and parse X12 structure via pyx12.x12file.X12Reader
        src_reader = io.StringIO(edi_text)
        try:
            reader = pyx12.x12file.X12Reader(src_reader)
            segments = list(reader)
        except Exception as parse_err:
            logger.error("PyX12 parsing exception: %s", parse_err)
            return {
                "valid": False,
                "validator_engine": "Validated using PyX12",
                "status_message": f"PyX12 parsing error: {str(parse_err)}",
                "total_segments": 0,
                "claims": 0,
                "errors": [{
                    "line": 0,
                    "segment": "ISA",
                    "element": None,
                    "severity": "error",
                    "code": "PYX12_PARSE_ERROR",
                    "message": f"Malformed X12 file: {str(parse_err)}"
                }],
                "warnings": [],
                "segment_summary": {}
            }

        total_segments = len(segments)
        segment_summary = {}
        claims_count = 0
        st_types = []

        for seg in segments:
            seg_id = seg.seg_id
            segment_summary[seg_id] = segment_summary.get(seg_id, 0) + 1
            if seg_id == 'CLP':
                claims_count += 1
            elif seg_id == 'ST':
                st_val = None
                try:
                    st_val = seg.get_value('ST01')
                except Exception:
                    pass
                if not st_val and len(seg.elements) > 0:
                    try:
                        st_val = seg.elements[0].get_value()
                    except Exception:
                        pass
                if st_val:
                    st_types.append(str(st_val).strip())

        # 2. Reject non-835 transactions using pyx12's parsed structure
        if st_types and any(t != '835' for t in st_types):
            non_835_type = next(t for t in st_types if t != '835')
            return {
                "valid": False,
                "validator_engine": "Validated using PyX12",
                "status_message": f"Rejected: Expected 835 transaction set, found '{non_835_type}'.",
                "total_segments": total_segments,
                "claims": claims_count,
                "errors": [{
                    "line": 1,
                    "segment": "ST",
                    "element": "ST01",
                    "severity": "error",
                    "code": "NON_835_TRANSACTION",
                    "message": f"Transaction set is '{non_835_type}'. 835 validator accepts only 835 Health Care Payment/Advice files."
                }],
                "warnings": [],
                "segment_summary": segment_summary
            }

        # 3. Validate using pyx12.x12n_document.x12n_document
        src_val = io.StringIO(edi_text)
        param = pyx12.params.params()
        
        old_stdout = sys.stdout
        old_stderr = sys.stderr
        captured_output = io.StringIO()
        sys.stdout = captured_output
        sys.stderr = captured_output

        is_valid_doc = False
        val_err_msg = ""
        try:
            is_valid_doc = pyx12.x12n_document.x12n_document(param, src_val, None, None)
        except Exception as val_err:
            logger.error("PyX12 validation exception: %s", val_err)
            is_valid_doc = False
            val_err_msg = str(val_err)
        finally:
            sys.stdout = old_stdout
            sys.stderr = old_stderr

        # 4. Extract errors and warnings from PyX12 output
        output_str = captured_output.getvalue().strip()
        errors = []
        warnings = []

        if val_err_msg:
            errors.append({
                "line": 0,
                "segment": "ISA",
                "element": None,
                "severity": "error",
                "code": "PYX12_PARSE_ERROR",
                "message": f"PyX12 parsing error: {val_err_msg}"
            })

        if not is_valid_doc or output_str:
            for line in output_str.split('\n'):
                line = line.strip()
                if line:
                    import re
                    line_num = 0
                    m = re.search(r'Line:(\d+)', line)
                    if m:
                        line_num = int(m.group(1))

                    if "is not a valid code" in line or "warning" in line.lower():
                        warnings.append({
                            "line": line_num,
                            "segment": "X12",
                            "element": None,
                            "severity": "warning",
                            "code": "PYX12_CODE_WARNING",
                            "message": line
                        })
                    else:
                        errors.append({
                            "line": line_num,
                            "segment": "X12",
                            "element": None,
                            "severity": "error",
                            "code": "PYX12_ERR",
                            "message": line
                        })

        overall_valid = is_valid_doc and (len(errors) == 0)

        return {
            "valid": overall_valid,
            "validator_engine": "Validated using PyX12",
            "status_message": "Validated using PyX12: File is valid." if overall_valid else "Validated using PyX12: Errors found.",
            "total_segments": total_segments,
            "claims": claims_count,
            "errors": errors,
            "warnings": warnings,
            "segment_summary": segment_summary
        }



class EDI835Validator:

    def __init__(self):
        self.engine = PyX12Validator()

    def validate(self, edi_text):
        return self.engine.validate(edi_text)
