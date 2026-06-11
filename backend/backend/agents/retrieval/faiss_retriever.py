from __future__ import annotations
import json
import os
from typing import List, Dict, Any
from backend.core.logging import logger

try:
    from langchain_community.vectorstores import FAISS
    from langchain_community.vectorstores.utils import DistanceStrategy
    from langchain_huggingface import HuggingFaceEmbeddings
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    from langchain_core.documents import Document
except ImportError:
    logger.warning("Langchain FAISS dependencies missing. Run: pip install faiss-cpu sentence-transformers langchain-community langchain-huggingface langchain-text-splitters")

class FAISSRetriever:
    """
    Retrieval Agent utilizing local FAISS vector search to drastically reduce LLM token usage.
    Embeds raw JSON data on-the-fly and retrieves only the semantically relevant chunks.
    """
    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        logger.info(f"Initializing local FAISS Retriever with embedding model: {model_name}")
        self.embeddings = HuggingFaceEmbeddings(model_name=model_name)
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
            separators=["\n\n", "\n", ".", " ", ""]
        )

    def process_and_index_json(self, raw_json_data: List[Dict[str, Any]]) -> FAISS:
        """
        Parses a list of massive JSON dictionaries, chunks them, and builds an in-memory FAISS index.
        """
        documents = []
        logger.info(f"Chunking {len(raw_json_data)} JSON protocol files for vector embedding...")
        
        for idx, item in enumerate(raw_json_data):
            # Build CLEAN prose from the protocol's headings (not raw JSON) so the
            # model gets readable evidence anchored to the actual disease.
            parts = []
            condition = item.get("Conditions", "")
            if condition:
                parts.append(f"Indication / Condition: {condition}")
            for h in item.get("Headings", []):
                h_title = h.get("Title", "")
                h_content = "\n".join(c for c in h.get("Content", []) if c)
                if h_content:
                    parts.append(f"## {h_title}\n{h_content}")
            raw_text = "\n\n".join(parts) if parts else json.dumps(item, indent=2)

            chunks = self.text_splitter.split_text(raw_text)
            for chunk in chunks:
                doc = Document(
                    page_content=chunk,
                    metadata={"source_protocol_index": idx}
                )
                documents.append(doc)
                
        logger.info(f"Generated {len(documents)} vector chunks. Building FAISS Index with Cosine Similarity...")
        vector_store = FAISS.from_documents(
            documents, 
            self.embeddings,
            distance_strategy=DistanceStrategy.COSINE
        )
        logger.info("FAISS Index build complete.")
        return vector_store

    def semantic_search(self, vector_store: FAISS, query: str, top_k: int = 5) -> str:
        """
        Searches the FAISS index for the query and returns the most relevant chunks.
        """
        logger.info(f"Performing FAISS semantic search for: '{query}'")
        docs = vector_store.similarity_search(query, k=top_k)
        
        # Combine the top_k chunks into a single context string
        context_chunks = [doc.page_content for doc in docs]
        final_context = "\n...[RAG CHUNK]...\n".join(context_chunks)
        
        logger.info(f"Retrieved {len(docs)} chunks. Reduced context size to {len(final_context)} characters.")
        return final_context
