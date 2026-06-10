import asyncio
from backend.core.logging import logger
from .subsection_generator import SubsectionGenerator

class SectionGenerator:
    """
    Orchestrates the generation of a top-level section (e.g., Section 4.0).
    If the section requires complex structure, it breaks it down into parallel subsection generations.
    """
    def __init__(self):
        self.sub_gen = SubsectionGenerator()

    async def generate_section(self, section_name: str, guidance: str, context: str, disease: str = "") -> str:
        logger.info(f"Assembling full section: {section_name}")

        # Example of dynamic structural breakdown.
        # In production, this breakdown comes from the template schema in the DB.
        if section_name == "Objectives and Endpoints":
            subsections = ["Primary Objective", "Secondary Objectives", "Exploratory Endpoints"]

            # Generate subsections in parallel for speed!
            tasks = [self.sub_gen.generate(sub, guidance, context, disease) for sub in subsections]
            results = await asyncio.gather(*tasks)

            # Assemble with markdown formatting
            assembled_text = ""
            for title, content in zip(subsections, results):
                assembled_text += f"### {title}\n{content}\n\n"
            return assembled_text

        else:
            # Generate as a single unified block
            return await self.sub_gen.generate(section_name, guidance, context, disease)
