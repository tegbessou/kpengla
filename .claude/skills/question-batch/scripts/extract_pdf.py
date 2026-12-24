"""Extrait le texte d'un PDF, avec un marqueur @@PAGE par page. Dépend de pypdf."""

import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from pypdf import PdfReader

WORKERS = 4


def text_of_pages(pdf: str, first: int, last: int) -> str:
    pages = PdfReader(pdf).pages
    return "".join(
        f"\n@@PAGE {number + 1}\n{pages[number].extract_text() or ''}"
        for number in range(first, last)
    )


def extract(pdf: str, destination: str) -> None:
    page_count = len(PdfReader(pdf).pages)
    bounds = [page_count * part // WORKERS for part in range(WORKERS + 1)]

    with ProcessPoolExecutor(WORKERS) as pool:
        parts = pool.map(text_of_pages, [pdf] * WORKERS, bounds[:-1], bounds[1:])
        Path(destination).write_text("".join(parts), encoding="utf-8")


if __name__ == "__main__":
    extract(sys.argv[1], sys.argv[2])
