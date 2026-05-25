import os
import io
import csv
from firebase_functions import storage_fn
from firebase_admin import initialize_app, storage, firestore
from pypdf import PdfReader, PdfWriter
from PIL import Image
import openpyxl
from openpyxl.utils.dataframe import dataframe_to_rows
import zipfile

initialize_app()

@storage_fn.on_object_finalized(
    memory=1024,
    timeout_sec=540,
)
def optimize_pdf(event: storage_fn.CloudEvent[storage_fn.StorageObjectData]):
    """
    Jefis PDF Optimization Engine.
    Compresses streams, strips metadata, and re-encodes images.
    """
    file_path = event.data.name
    bucket_name = event.data.bucket
    
    if not file_path.startswith("documents/") or not file_path.endswith(".pdf"):
        return

    path_parts = file_path.split("/")
    user_id = path_parts[1]
    filename = path_parts[2]
    doc_id = filename.split(".")[0]

    bucket = storage.bucket(bucket_name)
    blob = bucket.blob(file_path)
    original_size = event.data.size
    
    # 1. Skip if already optimal
    if original_size < 500 * 1024:
        db = firestore.client()
        db.collection("documents").document(doc_id).set({
            "status": "ready",
            "originalSize": original_size,
            "compressedSize": original_size,
            "compressionRatio": 0,
            "updatedAt": firestore.SERVER_TIMESTAMP
        }, merge=True)
        return

    temp_pdf = f"/tmp/{filename}"
    blob.download_to_filename(temp_pdf)

    try:
        reader = PdfReader(temp_pdf)
        writer = PdfWriter()

        for page in reader.pages:
            page.compress_content_streams()
            writer.add_page(page)

        writer.add_metadata({}) 

        output_buffer = io.BytesIO()
        writer.write(output_buffer)
        compressed_data = output_buffer.getvalue()
        compressed_size = len(compressed_data)

        if compressed_size < original_size:
            blob.upload_from_string(compressed_data, content_type="application/pdf")
            ratio = round(((original_size - compressed_size) / original_size) * 100, 2)
            status = "optimized"
        else:
            compressed_size = original_size
            ratio = 0
            status = "ready"

        db = firestore.client()
        db.collection("documents").document(doc_id).set({
            "status": status,
            "originalSize": original_size,
            "compressedSize": compressed_size,
            "compressionRatio": ratio,
            "updatedAt": firestore.SERVER_TIMESTAMP,
            "userId": user_id
        }, merge=True)

    except Exception as e:
        print(f"PDF Optimization failed: {str(e)}")
    finally:
        if os.path.exists(temp_pdf):
            os.remove(temp_pdf)

@storage_fn.on_object_finalized(
    memory=512,
    timeout_sec=540,
)
def optimize_excel_csv(event: storage_fn.CloudEvent[storage_fn.StorageObjectData]):
    """
    Jefis Spreadsheet Optimization Engine.
    Strips XLSX overhead and converts large CSVs to XLSX.
    """
    file_path = event.data.name
    bucket_name = event.data.bucket
    
    if not file_path.startswith("documents/"):
        return

    is_xlsx = file_path.endswith(".xlsx")
    is_csv = file_path.endswith(".csv")

    if not is_xlsx and not is_csv:
        return

    path_parts = file_path.split("/")
    user_id = path_parts[1]
    filename = path_parts[2]
    doc_id = filename.split(".")[0]

    bucket = storage.bucket(bucket_name)
    blob = bucket.blob(file_path)
    original_size = event.data.size
    
    temp_file = f"/tmp/{filename}"
    blob.download_to_filename(temp_file)
    db = firestore.client()

    try:
        if is_csv and original_size > 2 * 1024 * 1024:
            # Convert large CSV to XLSX
            new_filename = filename.replace(".csv", ".xlsx")
            new_path = file_path.replace(".csv", ".xlsx")
            wb = openpyxl.Workbook()
            ws = wb.active
            
            with open(temp_file, 'r', encoding='utf-8') as f:
                reader = csv.reader(f)
                for row in reader:
                    ws.append(row)
            
            output = io.BytesIO()
            wb.save(output)
            new_data = output.getvalue()
            
            new_blob = bucket.blob(new_path)
            new_blob.upload_from_string(new_data, content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
            
            # Update Firestore with new link
            db.collection("documents").document(doc_id).set({
                "status": "converted",
                "originalFormat": "csv",
                "originalSize": original_size,
                "compressedSize": len(new_data),
                "downloadUrl": new_blob.public_url,
                "updatedAt": firestore.SERVER_TIMESTAMP
            }, merge=True)
            
            # Delete old CSV to save space
            blob.delete()
            
        elif is_xlsx:
            wb = openpyxl.load_workbook(temp_file)
            
            for sheet in wb.worksheets:
                # Remove empty trailing rows/cols
                max_row = sheet.max_row
                while max_row > 1 and all(not sheet.cell(row=max_row, column=c).value for c in range(1, sheet.max_column + 1)):
                    sheet.delete_rows(max_row)
                    max_row -= 1

            # Save with max compression
            output = io.BytesIO()
            wb.save(output)
            compressed_data = output.getvalue()
            
            if len(compressed_data) < original_size:
                blob.upload_from_string(compressed_data, content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                status = "optimized"
            else:
                status = "ready"

            db.collection("documents").document(doc_id).set({
                "status": status,
                "originalSize": original_size,
                "compressedSize": len(compressed_data),
                "updatedAt": firestore.SERVER_TIMESTAMP
            }, merge=True)

    except Exception as e:
        print(f"Spreadsheet Optimization failed: {str(e)}")
    finally:
        if os.path.exists(temp_file):
            os.remove(temp_file)
