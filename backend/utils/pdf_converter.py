
import sys
import fitz  # PyMuPDF
import os
import json

def convert_pdf_to_images(pdf_path):
    if not os.path.exists(pdf_path):
        print(json.dumps({"error": "File not found"}))
        sys.exit(1)

    try:
        doc = fitz.open(pdf_path)
        output_files = []
        
        # Create a directory for the images if it doesn't exist
        output_dir = os.path.dirname(pdf_path)
        base_name = os.path.splitext(os.path.basename(pdf_path))[0]
        
        for i, page in enumerate(doc):
            pix = page.get_pixmap(matrix=fitz.Matrix(2, 2)) # 2x zoom for better OCR
            output_file = os.path.join(output_dir, f"{base_name}_page_{i+1}.png")
            pix.save(output_file)
            output_files.append(output_file)
            
        print(json.dumps({"success": True, "files": output_files}))
        
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: python pdf_converter.py <pdf_path>"}))
        sys.exit(1)
        
    convert_pdf_to_images(sys.argv[1])
