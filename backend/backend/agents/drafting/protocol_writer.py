from backend.core.logging import logger
from .section_generator import SectionGenerator
from .template_mapper import TemplateMapper

class ProtocolWriter:
    """
    High-level engine that manages the drafting pipeline.
    Combines template regulatory constraints with the actual LLM generation.
    """
    def __init__(self):
        self.mapper = TemplateMapper()
        self.sec_gen = SectionGenerator()

    async def draft_protocol_section(self, template_type: str, section_name: str, context: str, disease: str = "") -> str:
        logger.info(f"ProtocolWriter initiated for {template_type} -> {section_name}")

        # 1. Look up strict template guidelines
        guidance = self.mapper.get_section_guidance(template_type, section_name)
        logger.info(f"Applied Guidance: {guidance}")

        # 2. Trigger Generation
        draft = await self.sec_gen.generate_section(section_name, guidance, context, disease)

        return draft
