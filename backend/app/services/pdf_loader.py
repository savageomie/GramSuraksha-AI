import fitz  # PyMuPDF
import logging

logger = logging.getLogger(__name__)

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """
    Extracts text from a PDF file (provided as bytes).
    Preserves logical flow as much as possible by iterating through pages and blocks.
    """
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        full_text = []

        for page in doc:
            # get_text("text") returns plain text, "blocks" gives more control
            # We'll stick to simple text extraction first, but we could use blocks for layout analysis
            text = page.get_text("text")
            full_text.append(text)
        
        doc.close()
        return "\n".join(full_text)
    except Exception as e:
        logger.error(f"Error extracting text from PDF: {e}")
        raise ValueError("Failed to extract text from PDF. Ensure it is a valid PDF file.")
