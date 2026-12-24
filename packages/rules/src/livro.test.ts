import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  aspects, attributes, effects, forms, ranges, skills, suits, times,
} from '@rpg/catalog';
// O texto impresso. As mudanças do autor ficam por cima, em `@rpg/catalog`.
import { abilities } from '../../catalog/src/book';

// Compara o catálogo, item por item, com a transcrição em regras/. O livro é a autoridade.
const root = fileURLToPath(new URL('../../../regras/', import.meta.url));
const read = (file: string) => readFileSync(root + file, 'utf8').replace(/\r\n/g, '\n')
  .replace(/^---\n[\s\S]*?\n---\n/, '');
const plain = (text: string) => text.replace(/\*\*/g, '').trim();
const slug = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pageOf = (line: string) => /^\[Página (\d+)\]/.exec(line)?.[1];
const cells = (line: string) => line.split('|').slice(1, -1).map(c => c.trim());

function tableRows(file: string) {
  let page = 0;
  const rows: { page: number; cells: string[] }[] = [];
  for (const line of read(file).split('\n')) {
    page = Number(pageOf(line) ?? page);
    if (!line.startsWith('|') || /^\|\s*-/.test(line)) continue;
    rows.push({ page, cells: cells(line) });
  }
  return rows;
}

describe('Catálogo contra regras/', () => {
  it('confere os 6 atributos (texto e página)', () => {
    let page = 0;
    const found: Record<string, { page: number; text: string }> = {};
    let current = '';
    for (const line of read('01_personagem/atributos.md').split('\n')) {
      page = Number(pageOf(line) ?? page);
      if (line.startsWith('## ')) current = '';
      if (line.startsWith('### ')) { current = slug(line.slice(4)); found[current] = { page, text: '' }; continue; }
      if (current && line.trim() && !line.startsWith('>') && !pageOf(line)) found[current].text = line.trim();
    }
    expect(attributes.map(a => a.id)).toEqual(['forca', 'destreza', 'vigor', 'cognicao', 'brio', 'ser']);
    for (const a of attributes) expect(found[a.id], a.id).toEqual({ page: a.page, text: a.description });
  });

  it('confere os 6 aspectos (texto e página)', () => {
    let page = 0;
    const found: Record<string, { page: number; text: string }> = {};
    let current = '';
    for (const line of read('01_personagem/aspectos.md').split('\n')) {
      page = Number(pageOf(line) ?? page);
      if (line.startsWith('## ')) current = '';
      if (line.startsWith('### ')) { current = slug(line.slice(4)); found[current] = { page, text: '' }; continue; }
      if (current && line.trim() && !line.startsWith('>') && !pageOf(line)) found[current].text = line.trim();
    }
    expect(aspects.map(a => a.id)).toEqual(['combate', 'defesa', 'introspeccao', 'manipulacao', 'criacao', 'adaptacao']);
    for (const a of aspects) expect(found[a.id], a.id).toEqual({ page: a.page, text: a.description });
  });

  it('confere as 26 perícias: texto, página, atributos (p. 14) e aspectos (pp. 12–13)', () => {
    let page = 0;
    const printed: Record<string, { page: number; text: string }> = {};
    for (const line of read('02_pericias/lista.md').split('\n')) {
      page = Number(pageOf(line) ?? page);
      const m = /^- \*\*(.+?)\*\* — (.+)$/.exec(line);
      if (m) printed[slug(m[1])] = { page, text: m[2].trim() };
    }
    const byAttribute: Record<string, string[]> = {};
    for (const { cells: [attr, list] } of tableRows('02_pericias/base.md').slice(1))
      for (const name of list.replace(/\.$/, '').split(',')) (byAttribute[slug(name)] ??= []).push(slug(attr));
    const byAspect: Record<string, string[]> = {};
    for (const { cells: [aspect, list] } of tableRows('02_pericias/escolha.md').slice(1))
      for (const name of list.replace(/\.$/, '').split(',')) (byAspect[slug(name)] ??= []).push(slug(aspect));

    expect(skills).toHaveLength(26);
    expect(Object.keys(printed)).toHaveLength(26);
    const order = ['forca', 'destreza', 'vigor', 'cognicao', 'brio', 'ser'];
    const sorted = (ids: string[]) => [...ids].sort((a, b) => order.indexOf(a) - order.indexOf(b));
    for (const skill of skills) {
      expect(printed[skill.id], skill.id).toEqual({ page: skill.page, text: skill.description });
      // Q14: Furtividade e Acrobacia completam as tabelas impressas.
      const attrs = skill.id === 'furtividade' ? ['destreza'] : byAttribute[skill.id] ?? [];
      expect(sorted([...skill.attributes]), skill.id + ' atributos').toEqual(sorted(attrs));
      const aspectOrder = aspects.map(a => a.id);
      const asp = skill.id === 'acrobacia' ? ['combate', 'adaptacao'] : byAspect[skill.id] ?? [];
      expect([...skill.aspects].sort(), skill.id + ' aspectos')
        .toEqual([...asp].sort((a, b) => aspectOrder.indexOf(a) - aspectOrder.indexOf(b)).sort());
    }
  });

  it('confere as 36 habilidades: aspecto, nível, texto, página e repetição', () => {
    const files: Record<string, string> = {
      combate: '05_habilidades/combate.md', defesa: '05_habilidades/defesa.md',
      introspeccao: '05_habilidades/introspeccao.md', manipulacao: '05_habilidades/manipulacao.md',
      criacao: '05_habilidades/criacao.md', adaptacao: '05_habilidades/adaptacao.md',
    };
    const found: Record<string, { aspect: string; level: number; page: number; text: string }> = {};
    for (const [aspect, file] of Object.entries(files)) {
      let page = 0, level = 0, id = '';
      for (const line of read(file).split('\n')) {
        page = Number(pageOf(line) ?? page);
        const lv = /^### Aspecto - (\d)/.exec(line);
        if (lv) { level = Number(lv[1]); id = ''; continue; }
        if (line.startsWith('#### ')) { id = slug(line.slice(5)); found[id] = { aspect, level, page, text: '' }; continue; }
        if (line.startsWith('---') || line.startsWith('#') || line.startsWith('[Página')) { if (!line.startsWith('[Página')) id = ''; continue; }
        // Os blocos `>` são atualizações do autor, fora do texto impresso.
        if (id && line.trim() && !line.startsWith('>')) found[id].text += (found[id].text ? '\n\n' : '') + plain(line);
      }
    }
    expect(Object.keys(found)).toHaveLength(36);
    expect(abilities).toHaveLength(36);
    for (const ability of abilities) {
      const book = found[ability.id];
      expect(book, ability.id + ' ausente no livro').toBeDefined();
      expect({ aspect: ability.aspect, level: ability.level, page: ability.page, text: plain(ability.description) }, ability.id)
        .toEqual(book);
      const repeatable = /aprendid[ao] mais de uma vez|aprenda essa habilidade mais uma vez/.test(book.text);
      expect(ability.repeatable, ability.id + ' repetição').toBe(repeatable);
    }
  });

  it('confere os 17 efeitos: texto, replicação, exemplos e página', () => {
    const found: Record<string, string[] & { page?: number }> = {};
    for (const file of ['impacto', 'estrutura', 'controle', 'mecanica'])
      for (const { page, cells: row } of tableRows(`07_efeitos/${file}.md`).slice(0)) {
        if (/^Efeitos de /.test(row[0])) continue;
        found[slug(row[0])] = Object.assign(row, { page });
      }
    expect(Object.keys(found)).toHaveLength(17);
    expect(effects).toHaveLength(17);
    for (const effect of effects) {
      const row = found[effect.id];
      expect(row, effect.id).toBeDefined();
      expect([effect.name, effect.description, effect.replication, effect.examples], effect.id).toEqual(row.slice(0, 4));
      expect(effect.page, effect.id + ' página').toBe(row.page);
    }
  });

  it('confere as 5 formas de manifestação', () => {
    const rows = tableRows('06_essencia/formas.md').slice(1);
    expect(forms).toHaveLength(5);
    expect(rows).toHaveLength(5);
    for (const [i, form] of forms.entries())
      expect([form.name, form.description, form.examples, form.page]).toEqual([...rows[i].cells, rows[i].page]);
  });

  it('confere os cinco tempos e os seis alcances (pp. 48 e 50)', () => {
    const delta = (text: string) => /^0/.test(text) ? 0 : Number(text.replace(/[^\d+-]/g, '').replace(/^([+-])/, '$1'));
    const timeRows = tableRows('08_conjuracao/tempo.md').slice(1);
    expect(times.map(t => [t.name.toLowerCase(), t.modifier, t.page])).toEqual(timeRows.map(r => [r.cells[0].toLowerCase(), delta(r.cells[2]), r.page]));
    const rangeRows = tableRows('08_conjuracao/alcance.md').slice(1);
    expect(ranges.map(r => [slug(r.name.replace(/\s*\(.*/, '')), r.modifier, r.page]))
      .toEqual(rangeRows.map(r => [slug(r.cells[0]), delta(r.cells[2]), r.page]));
    const meters = Object.fromEntries(rangeRows.map(r => [slug(r.cells[0]), /(\d+) metros/.exec(r.cells[1])?.[1]]));
    for (const r of ranges) {
      const shown = /\((\d+) m\)/.exec(r.name)?.[1];
      if (shown) expect(shown, r.id).toBe(meters[r.id]);
    }
  });

  it('mantém os quatro naipes da ficha (Q26)', () => {
    expect(suits.map(s => [s.id, s.name, s.symbol])).toEqual([
      ['ataque', 'Ataque', '♠'], ['controle', 'Controle', '♥'], ['efeitos', 'Efeitos', '♣'], ['utilidade', 'Utilidade', '♦'],
    ]);
  });
});
