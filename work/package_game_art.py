from pathlib import Path
import sys

from PIL import Image, ImageOps


def package_units(source, target):
    sheet = Image.open(source).convert("RGBA")
    atlas = Image.new("RGBA", (768, 768))
    row_edges = [0, 0.258, 0.503, 0.743, 1]
    for index in range(16):
        row, column = divmod(index, 4)
        sprite = sheet.crop((
            round(column * sheet.width / 4),
            round(row_edges[row] * sheet.height),
            round((column + 1) * sheet.width / 4),
            round(row_edges[row + 1] * sheet.height),
        ))
        sprite = ImageOps.contain(sprite, (188, 188), Image.Resampling.LANCZOS)
        atlas.paste(sprite, (column * 192 + (192 - sprite.width) // 2,
                             row * 192 + 190 - sprite.height))
    atlas.save(target / "units.webp", quality=91, method=6)


def package_scenes(source, target):
    sheet = Image.open(source).convert("RGB")
    names = ("cantoalba", "ruta-norte", "ruinas", "bastion-ceniza")
    for index, name in enumerate(names):
        row, column = divmod(index, 2)
        # Trim the panel joins so the other scenes never show along an edge.
        scene = sheet.crop((
            column * sheet.width // 2 + 8,
            row * sheet.height // 2 + 8,
            (column + 1) * sheet.width // 2 - 8,
            (row + 1) * sheet.height // 2 - 8,
        ))
        scene.save(target / f"{name}.webp", quality=88, method=6)


target = Path("outputs/prototipo/art")
target.mkdir(parents=True, exist_ok=True)
kind, source = sys.argv[1:]
if kind == "units":
    package_units(source, target)
elif kind == "scenes":
    package_scenes(source, target)
elif kind == "terrain":
    with Image.open(source) as sheet:
        sheet = ImageOps.fit(sheet.convert("RGB"), (768, 512), Image.Resampling.LANCZOS)
        sheet.save(target / "terrain.webp", quality=86, method=6)
elif kind == "buildings":
    with Image.open(source) as sheet:
        sheet = ImageOps.fit(sheet.convert("RGB"), (900, 900), Image.Resampling.LANCZOS)
        sheet.save(target / "buildings.webp", quality=88, method=6)
elif kind == "places":
    with Image.open(source) as sheet:
        sheet = sheet.convert("RGBA").resize((768, 768), Image.Resampling.LANCZOS)
        sheet.save(target / "map-places.webp", quality=90, method=6)
