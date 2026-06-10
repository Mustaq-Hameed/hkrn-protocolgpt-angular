import os
from azure.core.credentials import AzureKeyCredential
from azure.search.documents.aio import SearchClient
from backend.core.settings import get_settings

class AzureSearchClientFactory:
    """
    Singleton factory for managing connections to the Azure AI Search cluster.
    Provides the core client used by all search modules.
    """
    
    @staticmethod
    def get_corpus_client() -> SearchClient:
        settings = get_settings()
        endpoint = os.getenv("AZURE_SEARCH_ENDPOINT", "https://mock-search.search.windows.net")
        key = os.getenv("AZURE_SEARCH_KEY", "mock-key")
        
        # EPIC-06: The central corpus index for all ingested protocols
        index_name = "protocol-corpus-index"
        
        return SearchClient(
            endpoint=endpoint,
            index_name=index_name,
            credential=AzureKeyCredential(key)
        )
