"""Gera o livro e os índices das notas de regras. Requer Python 3.10+."""
import argparse
import re
import subprocess
import sys
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RULES = ROOT / "regras"
BOOK = ROOT / "livro-completo.md"
PDF = "Efeitos_20261218_002329_0000.pdf"
PAGES = 53
MARK = re.compile(r"^\[Página (\d+)\]\(\.\./\.\./livro-completo\.md#p-\1\)$", re.M)


@dataclass
class Note:
    order: int
    path: Path
    title: str
    tags: str
    parts: list

    def row(self, base):
        first, last = self.parts[0][0], self.parts[-1][0]
        span = str(first) if first == last else f"{first}–{last}"
        link = self.path.relative_to(base).as_posix()
        return f"| [{self.title}]({link}) | {self.tags} | {span} |"


def read(path):
    return path.read_text(encoding="utf-8-sig")


def note(path):
    text = read(path)

    def match(pattern):
        found = re.search(pattern, text, re.M)
        if not found:
            raise ValueError(f"{path.name} sem campo ou título para {pattern}")
        return found[1]

    order = int(match(r"^ordem: (\d+)$"))
    title = match(r"^# (.+)$")
    tags = match(r"^tags: \[(.+)\]$")
    pages = [int(n) for n in match(r"^paginas: \[([\d, ]+)\]$").split(",")]
    if text.count("\n---\n") != 2 or not text.startswith("---\ntype: regra\n"):
        raise ValueError(f"{path} fora do modelo de regra")
    body = text.rsplit("\n---\n", 1)[0]
    pieces = MARK.split(body)
    parts = [(int(p), s.strip()) for p, s in zip(pieces[1::2], pieces[2::2])]
    if [p for p, s in parts] != pages or any(not s for p, s in parts):
        raise ValueError(f"Marcadores ou páginas ausentes em {path}")
    return Note(order, path, title, tags, parts)


def build(notes):
    outputs = {}
    groups = defaultdict(list)
    by_page = defaultdict(list)
    for item in notes:
        groups[item.path.parent].append(item)
        for page, content in item.parts:
            by_page[page].append((item, content))
    if list(by_page) != list(range(1, PAGES + 1)):
        raise ValueError("Confira a sequência de páginas do livro")
    index = ["# Índice das regras de A Convergência RPG",
             "[Início](../AGENTS.md) · [Livro completo](../livro-completo.md) · "
             "[Ressalvas do original](../notas-de-leitura.md)",
             "Busque pelo nome de uma perícia, habilidade ou efeito e abra o assunto da mesma linha."]
    header = "| Assunto | Termos de busca | Páginas |\n| --- | --- | --- |\n"
    for folder, items in sorted(groups.items()):
        ctx = folder / "CONTEXT.md"
        original = read(ctx)
        title = original.splitlines()[0].removeprefix("# ")
        before, _, rest = original.partition("| Assunto |")
        _, sep, after = rest.partition("\n## Process")
        if not sep:
            raise ValueError(f"Falta a tabela ou o procedimento em {ctx}")
        table = header + "\n".join(n.row(folder) for n in items)
        outputs[ctx] = before + table + "\n" + sep + after
        index += [f"## {title}", f"[Guia da seção]({folder.name}/CONTEXT.md)",
                  header + "\n".join(n.row(RULES) for n in items)]
    outputs[RULES / "_index.md"] = "\n\n".join(index) + "\n"

    book = ["# A Convergência RPG · Primeiro playtest",
            f"[PDF original]({PDF}) · [Índice por assunto](regras/_index.md) · "
            "[Notas sobre a transcrição](notas-de-leitura.md)",
            "> Edição em Markdown gerada a partir dos [arquivos de regras](regras/CONTEXT.md). "
            "A numeração segue as páginas do PDF.",
            "## Sumário"]
    toc = []
    for page, sections in by_page.items():
        titles = [n.title for n, _ in sections if n.parts[0][0] == page]
        if titles:
            toc.append(f"- [P. {page} · {' / '.join(titles)}](#p-{page})")
    book.append("\n".join(toc))
    for page, sections in by_page.items():
        links = " · ".join(f"[{n.title}]({n.path.relative_to(ROOT).as_posix()})" for n, _ in sections)
        book += [f'<a id="p-{page}"></a>', f"[Página {page}]({PDF}#page={page}) · {links}"]
        book.extend(s for _, s in sections)
    outputs[BOOK] = "\n\n".join(book) + "\n"
    return outputs


def run(update):
    files = [f for f in RULES.glob("*/*.md") if f.name != "CONTEXT.md"]
    notes = sorted(map(note, files), key=lambda n: n.order)
    if [n.order for n in notes] != list(range(1, len(notes) + 1)):
        raise ValueError("A ordem das notas deve ser única e consecutiva a partir de 1")
    nums = [p for n in notes for p, _ in n.parts]
    if nums != sorted(nums):
        raise ValueError("Páginas fora de ordem")
    for path, text in build(notes).items():
        if path.exists() and read(path) == text:
            continue
        if not update:
            raise ValueError(f"{path.name} desatualizado. Execute com --gerar")
        path.write_text(text, encoding="utf-8", newline="\n")
    anchors = set(re.findall(r'<a id="p-(\d+)"></a>', read(BOOK)))
    for doc in ROOT.rglob("*.md"):
        if any(part.startswith(".") or part in {"_templates", "node_modules"}
               for part in doc.relative_to(ROOT).parts):
            continue
        for anchor in re.findall(r"\]\([^)]*#p-(\d+)\)", read(doc)):
            if anchor not in anchors:
                raise ValueError(f"Página inexistente em {doc.name} ({anchor})")
    subprocess.run([sys.executable, "-I", str(ROOT / "_tools" / "links.py")], check=True)
    return f"{len(notes)} arquivos de regras e {PAGES} páginas. Livro, índices e links conferidos."


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--gerar", action="store_true", help="Atualiza o livro e os índices antes de validar.")
    args = parser.parse_args()
    status = ROOT / "check.md"
    status.write_text("fail: verificação ainda não concluída\n", encoding="utf-8")
    try:
        summary = run(args.gerar)
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        status.write_text(f"fail: {exc}\n", encoding="utf-8")
        sys.exit(str(exc))
    status.write_text("pass\n\n" + summary + "\n", encoding="utf-8")
    print(summary)
