import docx
from backend.core.logging import logger

class DocxExtractor:
    """Extracts raw text from DOCX files for corpus ingestion."""
    
    def extract_text(self, file_path: str) -> str:
        try:
            doc = docx.Document(file_path)
            return "\n".join([paragraph.text for paragraph in doc.paragraphs])
        except Exception as e:
            logger.error(f"Failed to extract DOCX {file_path}: {str(e)}")
            raise
