import httpx
from backend.core.logging import logger
from typing import Dict, Any, Optional

class CTGovClient:
    """
    On-demand REST client for the ClinicalTrials.gov V2 API.
    Used for retrieving structured trial data when bypassing the nightly ADF batch pipeline.
    """
    BASE_URL = "https://clinicaltrials.gov/api/v2/studies"
    
    @classmethod
    async def fetch_trial_by_nct(cls, nct_id: str) -> Optional[Dict[str, Any]]:
        """Fetches the full structured protocol JSON for a specific NCT ID."""
        url = f"{cls.BASE_URL}/{nct_id}"
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(url, timeout=30.0)
                
                if response.status_code == 404:
                    logger.warning(f"Trial {nct_id} not found on ClinicalTrials.gov")
                    return None
                    
                response.raise_for_status()
                data = response.json()
                
                logger.info(f"Successfully fetched {nct_id} from CT.gov v2 API")
                return data
                
        except httpx.HTTPError as e:
            logger.error(f"HTTP error occurred while fetching {nct_id} from CT.gov: {str(e)}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error parsing {nct_id} from CT.gov: {str(e)}")
            return None

    @classmethod
    async def search_trials_by_condition(cls, condition: str, phase: str = None) -> list:
        """Searches CT.gov for trials matching the condition and optionally phase."""
        url = f"{cls.BASE_URL}"
        params = {"query.cond": condition}
        if phase:
            # CT.gov v2 uses PHASE_1, PHASE_2, etc.
            params["filter.phase"] = phase.upper().replace(" ", "_")
            
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(url, params=params, timeout=30.0)
                response.raise_for_status()
                data = response.json()
                studies = data.get("studies", [])
                logger.info(f"Found {len(studies)} trials on CT.gov for {condition} (Phase: {phase})")
                return studies
        except Exception as e:
            logger.error(f"Error searching CT.gov for condition {condition}: {str(e)}")
            return []
