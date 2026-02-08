import pdfplumber
import io
import logging

logger = logging.getLogger(__name__)

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Extracts text from a PDF file safely.
    
    Args:
        file_bytes: Raw bytes of the PDF file.
        
    Returns:
        str: Extracted text content.
    """
    try:
        text_content = []
        
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                text = page.extract_text()
                if text:
                    text_content.append(text)
        
        full_text = "\n".join(text_content)
        
        if not full_text.strip():
            logger.warning("PDF extraction returned empty text.")
            return ""
            
        return full_text

    except Exception as e:
        logger.error(f"Error extracting text from PDF: {str(e)}")
        raise e
