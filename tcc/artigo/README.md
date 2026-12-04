# Artigo Memora — revisão de 17/11/2026

Esta versão incorpora a revisão de Glívia de 16/11 e as orientações de Poliana de 17/11. A orientadora concordou com os comentários da coorientadora e autorizou a reorganização da fundamentação: memória cache antes de software educacional e retirada da subseção isolada de IHC. O parágrafo sobre a importância da usabilidade encerra software educacional; os métodos são explicados na inspeção e na avaliação. A declaração de uso de IA é apresentada em seção própria, após os agradecimentos. Consulte [REVISAO-POLIANA-17-11.md](REVISAO-POLIANA-17-11.md), a [conferência das 100 anotações](REVISAO-GLIVIA-16-11.md) e a [#105](https://github.com/LuizJr2001/memora-cache-simulator-tcc/issues/105). O artigo usa abnTeX2 em modo artigo, recomposto a partir do exemplo de Hugo Barbosa confirmado pelo autor em 14/11.

## Estrutura atual

1. Introdução centrada em memória cache; fundamentação em cache e software educacional; trabalhos relacionados.
2. Metodologia: diagrama de seis etapas e explicação de cada uma.
3. Definição de escopo e requisitos: comparação e escolha do Beto, levantamento de 13 respostas com todos os resultados, prioridades numeradas, inspeção qualitativa e protótipo revisado por docentes.
4. Implementação: HTML/CSS/JavaScript, organização da aplicação, funcionalidades e verificação técnica em alto nível.
5. Avaliação do Memora: preparação, sete entrevistas individuais de um único ciclo, indicadores de realização das tarefas, entrevista pós-teste, análise e ajustes de interface.
6. Discussão, conclusão, referências, agradecimentos, declaração de uso de IA, folha de aprovação (na versão privada de entrega), apêndices e anexo.

## Overleaf e compilação

Importe o ZIP como projeto, selecione `main.tex` e use pdfLaTeX com BibTeX. Os arquivos de `secoes/` compõem o artigo e devem ser mantidos no projeto. Em uma instalação TeX Live completa:

```bash
latexmk -pdf -interaction=nonstopmode -halt-on-error main.tex
```

Para regenerar os gráficos com Python e matplotlib:

```bash
python3 scripts/gerar_levantamento.py
python3 scripts/gerar_conclusao_tarefas.py
python3 scripts/gerar_avaliacao_rapida.py
```

Da raiz do repositório, `python3 tcc/empacotar_artigo.py` sincroniza o ZIP, incluindo dados anonimizados, figuras, bibliografia e fontes. Os arquivos auxiliares e o PDF compilado ficam fora do pacote.

## Dados e fontes

O levantamento de requisitos e a avaliação com estudantes têm bases distintas: 13 respostas sobre o Beto e sete entrevistas sobre o Memora. Os tempos e códigos das entrevistas foram preservados. Os rótulos `original`/`complementar` nos CSVs são históricos da consolidação documental, sem representar duas rodadas de teste. Consulte [dados/PROVENIENCIA.md](dados/PROVENIENCIA.md).

As capturas da aplicação são ilustrativas e não representam a tela de cada entrevista. Os ajustes de reprodução, edição e ajuda integrados na evolução da aplicação ainda precisam ser reavaliados com estudantes.

## Conferência editorial

- [Orientações de Poliana e resolução da estrutura](REVISAO-POLIANA-17-11.md).
- [Validação desta entrega](VALIDACAO-17-11.md).
- [Revisão dos novos comentários e áudios](REVISAO-POLIANA-AUDIOS-13-11.md).
- [Conferência anterior das 56 exclusões](REVISAO-POLIANA-13-11.md).
- [Revisão de modelo, questionário e itálicos](REVISAO-14-11.md).
- [Validação histórica de 16/11](VALIDACAO-16-11.md).
- [Validação histórica de 14/11](VALIDACAO-14-11.md).
- [Questionário em branco](instrumentos/questionario-aplicado.pdf) e [enunciados conferidos](instrumentos/questionario-aplicado.json).
- [Validação histórica de 13/11](VALIDACAO-13-11.md).
- [Organização dos apêndices](APENDICES.md) e [composição do modelo](TEMPLATE.md).

As macros `datasubmissao` e `dataaprovacao` só devem receber datas confirmadas pela disciplina.

## Revisão e entrega

O artigo foi encaminhado à Glívia em **15/11** e a resposta com comentários foi recebida em **16/11**, conforme o registro da revisão anterior. Em **17/11**, Poliana aprovou a aplicação dos comentários de Glívia e pediu as adequações documentadas nesta versão. O próximo passo é encaminhar o PDF resultante à Poliana para nova leitura e liberação do envio à banca. O prazo informado para a banca permanece **18/11/2026**, horário de Brasília, condicionado a essa liberação. O envio da nova versão e a liberação final ainda não foram registrados. A [issue de calendário](https://github.com/LuizJr2001/memora-cache-simulator-tcc/issues/22) acompanha esses marcos.

## Versão final de entrega (04/12/2026)

O arquivo `main.tex` insere automaticamente todas as páginas da folha de aprovação do SIPAC após a declaração de uso de IA e antes dos apêndices, se o PDF original estiver em `documentos/folha-aprovacao.pdf`. O documento assinado não é versionado, pois contém dados administrativos e código de verificação. O pacote público e o CI continuam compilando sem a folha. Para gerar o ZIP privado, coloque o PDF nesse caminho e execute `python3 tcc/empacotar_artigo.py --entrega`; o resultado é `tcc/tcc-entrega-privado.zip`. Não publique esse ZIP nem o PDF compilado com a folha no repositório público. No Overleaf, importe o ZIP privado e compile `main.tex` com pdfLaTeX.
