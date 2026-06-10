import os
import glob

directory = r"d:\protocolgpt\backend\agents"

replacements = {
    '"claude-3-5-sonnet"': '"claude-sonnet-4-6"',
    '"claude-3-opus"': '"claude-opus-4-6"',
    '"claude-3-haiku"': '"claude-haiku-4-5-20251001"'
}

for root, _, files in os.walk(directory):
    for file in files:
        if file.endswith(".py"):
            filepath = os.path.join(root, file)
            with open(filepath, "r") as f:
                content = f.read()
            
            modified = False
            for old, new in replacements.items():
                if old in content:
                    content = content.replace(old, new)
                    modified = True
                    
            if modified:
                with open(filepath, "w") as f:
                    f.write(content)
                print(f"Updated models in {filepath}")
