from backend.core.logging import logger
from backend.corpus.extraction.pdf_extractor import PDFExtractor
from backend.corpus.extraction.docx_extractor import DocxExtractor
from backend.corpus.extraction.chunker import SemanticChunker
from backend.corpus.extraction.metadata_extractor import MetadataExtractor
from backend.corpus.classification.classifier import ProtocolClassifier
from backend.corpus.disease_graph.mapper import DiseaseMapper
from backend.corpus.governance.quality_gate import ExtractionQualityGate
from backend.corpus.indexing.azure_search import AzureSearchIndexer

class CorpusIngestionPipeline:
    """
    EPIC-06: Orchestrates the entire ETL pipeline from CT.gov/PDF upload 
    to Azure AI Search indexing.
    """
    def __init__(self):
        self.pdf_ext = PDFExtractor()
        self.docx_ext = DocxExtractor()
        self.chunker = SemanticChunker()
        self.meta_ext = MetadataExtractor()
        self.classifier = ProtocolClassifier()
        self.disease_mapper = DiseaseMapper()
        self.gate = ExtractionQualityGate()
        self.indexer = AzureSearchIndexer()

    async def run_pipeline(self, file_path: str, nct_id: str) -> bool:
        logger.info(f"Starting ingestion pipeline for {file_path}")
        
        # 1. Extraction
        if file_path.lower().endswith('.pdf'):
            text = self.pdf_ext.extract_text(file_path)
        elif file_path.lower().endswith('.docx'):
            text = self.docx_ext.extract_text(file_path)
        else:
            raise ValueError(f"Unsupported file format: {file_path}")

        # 2. Chunking & Metadata
        chunks = self.chunker.chunk_text(text)
        metadata = self.meta_ext.extract_metadata(text)
        
        # 3. Disease Normalization
        disease = self.disease_mapper.map_disease(metadata.get("indication", ""))
        metadata["meddra_code"] = disease["meddra_code"]
        
        # 4. Classification
        for i, chunk in enumerate(chunks):
            category = self.classifier.classify_chunk(chunk)
            # Annotate chunks for vector index
            
        # 5. Governance Quality Gate
        if not self.gate.evaluate_extraction(chunks, metadata):
            logger.error(f"Ingestion failed quality gate for {nct_id}")
            return False

        # 6. Index to Azure AI Search
        await self.indexer.index_chunks(chunks, metadata, nct_id)
        
        logger.info(f"Successfully ingested {nct_id} into ProtocolGPT Corpus.")
        return True
