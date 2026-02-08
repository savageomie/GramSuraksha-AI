import asyncio
import os
import sys

# Add backend to path so we can import app modules
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.services.policy_service import analyze_policy_upload

async def debug_analysis():
    print("Starting debug analysis...")
    
    # create a dummy valid PDF content with enough text to trigger analysis
    # This is a minimal valid PDF with "Hello World"
    pdf_content = (
        b"%PDF-1.1\n"
        b"1 0 obj\n"
        b"<<\n"
        b"/Type /Catalog\n"
        b"/Pages 2 0 R\n"
        b">>\n"
        b"endobj\n"
        b"2 0 obj\n"
        b"<<\n"
        b"/Type /Pages\n"
        b"/Kids [3 0 R]\n"
        b"/Count 1\n"
        b"/MediaBox [0 0 300 144]\n"
        b">>\n"
        b"endobj\n"
        b"3 0 obj\n"
        b"<<\n"
        b"/Type /Page\n"
        b"/Parent 2 0 R\n"
        b"/Resources <<\n"
        b"/Font <<\n"
        b"/F1 4 0 R\n"
        b">>\n"
        b">>\n"
        b"/Contents 5 0 R\n"
        b">>\n"
        b"endobj\n"
        b"4 0 obj\n"
        b"<<\n"
        b"/Type /Font\n"
        b"/Subtype /Type1\n"
        b"/Name /F1\n"
        b"/BaseFont /Helvetica\n"
        b">>\n"
        b"endobj\n"
        b"5 0 obj\n"
        b"<< /Length 55 >>\n"
        b"stream\n"
        b"BT /F1 18 Tf 0 0 Td (Policy Document Sample Text for Analysis) Tj ET\n"
        b"endstream\n"
        b"endobj\n"
        b"xref\n"
        b"0 6\n"
        b"0000000000 65535 f \n"
        b"0000000010 00000 n \n"
        b"0000000060 00000 n \n"
        b"0000000157 00000 n \n"
        b"0000000258 00000 n \n"
        b"0000000345 00000 n \n"
        b"trailer\n"
        b"<<\n"
        b"/Size 6\n"
        b"/Root 1 0 R\n"
        b">>\n"
        b"startxref\n"
        b"451\n"
        b"%%EOF\n"
    )

    try:
        # Call the service directly
        # We need to mock the file upload or just pass bytes if the service accepts bytes
        # Looking at policy_service.py: analyze_policy_upload(file_bytes: bytes)
        
        result = await analyze_policy_upload(pdf_content)
        
        print("\n--- Result ---")
        print(result)
        
        if result.simple_explanation.startswith("We could not process"):
            print("\n!!! FAILURE DETECTED (Fallback triggered) !!!")
            print("The service caught an exception and returned a fallback.")
            print("To see the real error, we need to modify the service to print the stack trace or run in a mode that doesn't swallow it.")
        else:
            print("\nSUCCESS: Analysis completed.")
            
    except Exception as e:
        print("\n!!! UNCAUGHT EXCEPTION !!!")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(debug_analysis())
