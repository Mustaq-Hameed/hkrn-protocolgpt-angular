import fitz  # PyMuPDF
from backend.core.logging import logger

class PDFExtractor:
    """Extracts raw text from PDF documents for corpus ingestion."""
    
    def extract_text(self, file_path: str) -> str:
        try:
            doc = fitz.open(file_path)
            text_blocks = []
            for page in doc:
                text_blocks.append(page.get_text())
            return "\n".join(text_blocks)
        except Exception as e:
            logger.error(f"Failed to extract PDF {file_path}: {str(e)}")
            raise
