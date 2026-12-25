"""Ajoute et corrige des questions dans un fichier de src/infrastructure/questions."""

from dataclasses import dataclass
from pathlib import Path


class QuestionRejected(Exception):
    pass


@dataclass(frozen=True)
class NewQuestion:
    theme: str
    level: int
    id: str
    statement: str
    right: str
    wrong: tuple[str, str, str]
    explanation: str
    references: tuple[str, ...]
    symbol: str = ""
    message: str = ""

    def reject_defects(self) -> None:
        if not self.id.startswith(f"{self.theme}-"):
            raise QuestionRejected(f"{self.id} : l’id commence par « {self.theme}- »")
        if len(self.wrong) != 3:
            raise QuestionRejected(f"{self.id} : trois mauvaises réponses attendues")

        texts = (self.statement, self.message, self.right, self.explanation, *self.wrong, *self.references)
        if any("'" in text for text in texts):
            raise QuestionRejected(f"{self.id} : apostrophe droite, écrire ’")

    def has_longest_right_answer(self) -> bool:
        return len(self.right) > max(len(answer) for answer in self.wrong)

    def as_typescript(self) -> str:
        symbol = f"      symbol: '{self.symbol}',\n" if self.symbol else ""
        one_line_message = self.message.replace("\n", "\\n")
        message = f"      message: '{one_line_message}',\n" if self.message else ""
        return (
            "    {\n"
            f"      id: '{self.id}',\n"
            f"{symbol}"
            f"{message}"
            f"      statement: '{self.statement}',\n"
            f"      right: '{self.right}',\n"
            f"      wrong: [{_quoted(self.wrong)}],\n"
            f"      explanation: '{self.explanation}',\n"
            f"      references: [{_quoted(self.references)}],\n"
            "    },\n"
        )


class QuestionFile:
    def __init__(self, path: str) -> None:
        self._path = Path(path)
        self._content = self._path.read_text(encoding="utf-8")

    def add(self, question: NewQuestion) -> None:
        question.reject_defects()
        if f"id: '{question.id}'" in self._content:
            raise QuestionRejected(f"{question.id} existe déjà")

        self._insert(question.as_typescript(), question.theme, question.level)
        if question.has_longest_right_answer():
            print(f"{question.id} : la bonne réponse est la plus longue")

    def replace(self, question_id: str, *changes: tuple[str, str]) -> None:
        start, end = self._span(question_id)
        block = self._content[start:end]
        for old, new in changes:
            occurrences = block.count(old)
            if occurrences != 1:
                raise QuestionRejected(f"{question_id} : {occurrences} fois « {old} »")
            block = block.replace(old, new)

        self._content = self._content[:start] + block + self._content[end:]

    def remove(self, question_id: str) -> str:
        start, end = self._span(question_id)
        block = self._content[start:end]
        self._content = self._content[:start] + self._content[end:]
        return block

    def move(self, question_id: str, theme: str, level: int) -> None:
        block = self.remove(question_id)
        self._insert(block, theme, level)

    def save(self) -> None:
        self._path.write_text(self._content, encoding="utf-8")

    def _insert(self, block: str, theme: str, level: int) -> None:
        section = self._content.index(f"questionsOn('{theme}', {level}, [")
        end_of_section = self._content.index("\n  ]),", section) + 1
        self._content = (
            self._content[:end_of_section] + block + self._content[end_of_section:]
        )

    def _span(self, question_id: str) -> tuple[int, int]:
        start = self._content.index(f"    {{\n      id: '{question_id}'")
        closing = "\n    },\n"
        return start, self._content.index(closing, start) + len(closing)


def _quoted(texts: tuple[str, ...]) -> str:
    return ", ".join(f"'{text}'" for text in texts)
