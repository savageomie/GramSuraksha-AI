import requests
import io

def test_upload():
    url = "http://localhost:8000/policy/simplify"
    
    # Create a dummy PDF file in memory
    # PDF header %PDF-1.0
    dummy_pdf_content = b"%PDF-1.0\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/MediaBox[0 0 3 3]>>endobj\nxref\n0 4\n0000000000 65535 f\n0000000010 00000 n\n0000000060 00000 n\n0000000111 00000 n\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n178\n%%EOF"
    
    files = {
        'file': ('test_policy.pdf', dummy_pdf_content, 'application/pdf')
    }
    
    print(f"Attempting to upload to {url}...")
    try:
        response = requests.post(url, files=files)
        print(f"Status Code: {response.status_code}")
        print(f"Response Body: {response.text}")
        
        if response.status_code == 200:
            print("SUCCESS: Upload accepted and processed.")
        else:
            print("FAILURE: Backend rejected the upload.")
            
    except requests.exceptions.ConnectionError:
        print("ERROR: Could not connect to localhost:8000. Is the backend running?")
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    test_upload()
