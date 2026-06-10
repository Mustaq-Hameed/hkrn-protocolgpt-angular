import json
from typing import TypeVar, Type, Any
from pydantic import BaseModel, ValidationError
from backend.core.logging import logger

T = TypeVar('T', bound=BaseModel)

class ResponseParser:
    """Parses raw text strings from LLMs into strictly typed Pydantic models."""
    
    @staticmethod
    def parse_json_to_model(raw_response: str, target_model: Type[T]) -> T:
        try:
            # Simple heuristic to strip markdown blocks if present
            clean_str = raw_response.strip()
            if clean_str.startswith("```json"):
                clean_str = clean_str[7:]
            if clean_str.endswith("```"):
                clean_str = clean_str[:-3]
                
            parsed_dict = json.loads(clean_str)
            return target_model(**parsed_dict)
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to decode JSON from LLM: {raw_response}. Error: {e}")
            raise ValueError("LLM output is not valid JSON.")
        except ValidationError as e:
            logger.error(f"LLM JSON does not match schema {target_model.__name__}: {e.errors()}")
            raise
