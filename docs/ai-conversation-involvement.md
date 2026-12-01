# Registro da Conversa com Agente de IA — Épico: Envolvimento (Involvement)

> Documento gerado conforme a orientação do `README.md` (*"é interessante, mas opcional, que a conversa seja exportada e enviada no formulário de encerramento, para entendermos como você trabalha com agentes e como escreve prompts"*).

- **Data:** 30/11/2026
- **Escopo:** Planejamento e implementação do épico **Envolvimento (`Involvement`)** exclusivamente em `client/`, mantendo `server/` intacto.
- **Fluxo adotado:** Modo de planejamento (`/plan`) com análise prévia do código e da API → revisão iterativa do plano → aprovação explícita → execução → testes automatizados, lint, build e verificação de integridade do `server/`.

---

## Turno 1 — Prompt Inicial (Modo `/plan`)

### Usuário
> /plan Nesse projeto existe 3 diretorios, client, docs e server. o Server nunca em hipotese nenhuma deve ser alterado. Preciso que voce leia o plano @docs/design-plan-involvement.md e me ajude a implementar ele. Ja deixei os services prontos do involvement para ser usado, porem nao quero criar uma nova tela, quero que seja usado a tela de Relatos onde cada relato pode ser clicavel, ao ser clicado deve abrir um modal com os campos preenchidos incluindo os envolvidos. Na listagem de dos relatos eu preciso tambem que voce adicione uma coluna para o envolvido do tipo whistleblower e caso nao tenha, coloque como anônimo. Para isso preciso que você também crie um context de Involvement e eu sei que não é o ideal mas ao listar os relatos é nescessario fazer o request para listar os envolvidos também e então cruzar os dados. Ao vincular uma pessoa no relato precisa ver se ela ja nao tem algun outro involvimento no mesmo relato.
>
> Preciso que você siga isso que tem no @[README.md]
> Você pode usar agentes de IA, como **Claude Code** ou **Cursor**. Nestes casos, é interessante, mas opcional, que a conversa seja exportada e enviada no formulário de encerramento, para entendermos como você trabalha com agentes e como escreve *prompts*.

### Agente — Pesquisa e Plano Inicial
1. Leu `docs/design-plan-involvement.md`, `README.md`, `MINI_PRD.md`, `API.md` e a estrutura de `client/src/` (`Records.page.tsx`, `Records.context.tsx`, `EditRecordModal.tsx`, `RecordsActionsCell.tsx`, `People.context.tsx`, `Companies.context.tsx`, `domain/Involvement/`).
2. Consultou `server/src/config/routes.php`, `InvolvementController.php`, `InvolvementService.php` e `Record.php` **apenas em modo leitura** para validar o contrato real da API.
3. Identificou uma divergência importante: os arquivos iniciais em `client/src/domain/Involvement/api/` chamavam `/involvements`, enquanto a API real em `server/` expõe `/records/{record_id}/involvements` (retornando `{ involvements, is_anonymous }`).
4. Elaborou o artefato `implementation_plan.md` cobrindo:
   - Ajuste dos serviços em `client/src/domain/Involvement/api/`.
   - Criação de helpers puros + testes unitários (`involvement.helper.ts` e `involvement.helper.test.ts`).
   - Criação do `InvolvementsContextProvider` consumindo `RecordsContext` e cruzando os envolvidos por `record_id` com `Promise.all`.
   - Criação do componente `RecordInvolvementsSection` dentro do `EditRecordModal`.
   - Evolução de `Records.page.tsx` (coluna **Relatante** com tag **Anônimo** + linhas clicáveis) e `RecordsActionsCell.tsx` (`stopPropagation`).
5. Submeteu o plano para revisão destacando dois pontos de confirmação:
   - Ajuste das rotas dos services em `client/`.
   - Decisão de UX no `Select` de pessoas para pessoas já vinculadas: **(1)** marcar `(Já vinculada)` mantendo selecionável para validar no clique ou **(2)** marcar `(Já vinculada)` e desabilitar a opção.

---

## Turno 2 — Atualização das Rotas pelo Usuário e Refinamento do Plano

### Usuário
> /plan Eu ja corrigir as rotas de Involvement/api corrija isso do plano

### Agente — Releitura e Atualização do Plano
1. Releu `Involvement.type.ts`, `list-involvement.service.ts`, `create-involvement.service.ts` e `delete-involvement.service.ts`.
2. Confirmou que as três rotas já estavam corrigidas para `/records/${record_id}/involvements` e `/records/${record_id}/involvements/${id}` (observando inclusive a ordem de parâmetros `(id, record_id)` em `deleteInvolvement`).
3. Identificou um ajuste mínimo restante de tipagem apenas em `list-involvement.service.ts`: `type Data` estava como `{ involvement: Involvement.Model[] }` (singular), mas a API retorna `{ involvements: Involvement.Model[], is_anonymous: boolean }`.
4. Atualizou `implementation_plan.md` para manter `create-involvement.service.ts` e `delete-involvement.service.ts` intocados, ajustar apenas o tipo `Data` de `list-involvement.service.ts`, e solicitou a definição da UX do `Select` de pessoas.

---

## Turno 3 — Definição da UX de Duplicidade no `Select`

### Usuário
> /plan No select mostre como ja vinculado e deixe como disable

### Agente — Consolidação do Plano
Atualizou `implementation_plan.md` registrando a decisão:
- No `Select` de pessoas do modal, pessoas que já possuem qualquer envolvimento no relato aparecem com o sufixo `— Já vinculada` e `disabled: true`.
- Mantida como defesa em profundidade a validação de duplicidade em `InvolvementsContext.addInvolvement` e o tratamento traduzido de erro HTTP `409 Conflict`.
- Solicitou aprovação final para iniciar a execução.

---

## Turno 4 — Aprovação e Execução

### Usuário
> Pode executar

### Agente — Implementação e Validação

#### Arquivos Criados e Alterados (somente em `client/`)
- **Alterado:** `client/src/domain/Involvement/Involvement.type.ts` — `updated_at: string | null` e tipo `RecordInvolvements`.
- **Alterado:** `client/src/domain/Involvement/api/list-involvement.service.ts` — ajuste do tipo `Data` para `Involvement.RecordInvolvements`.
- **Criado:** `client/src/domain/Involvement/involvement.helper.ts` — labels/cores em português, `hasPersonInvolvement`, `getWhistleblowerNames`, `isRecordAnonymous` e `makeInvolvementErrorMessage`.
- **Criado:** `client/src/domain/Involvement/involvement.helper.test.ts` — 11 testes unitários em Vitest.
- **Criado:** `client/src/domain/Involvement/Involvements.context.tsx` — `InvolvementsContextProvider` + `useInvolvementsContext` buscando envolvidos por relato em paralelo (`Promise.all`), validando duplicidade e sincronizando modal e tabela ao vincular/remover.
- **Criado:** `client/src/domain/Involvement/components/RecordInvolvementsSection.tsx` — cabeçalho com tag `Relato anônimo` / `Relato identificado`, formulário inline de vínculo com busca por nome/CPF e opções já vinculadas marcadas como `— Já vinculada` e `disabled`, lista de envolvidos com tags coloridas e remoção via `Popconfirm`.
- **Alterado:** `client/src/domain/record/components/EditRecordModal.tsx` — largura `720px`, título `Detalhes do relato #<id>` e inclusão de `<RecordInvolvementsSection recordId={record.id} />`.
- **Alterado:** `client/src/domain/record/components/RecordsActionsCell.tsx` — `e.stopPropagation()` para evitar que cliques nos botões de ação ou no `Popconfirm` abram o modal pelo clique da linha.
- **Alterado:** `client/src/pages/Records.page.tsx` — inclusão de `PeopleContextProvider` e `InvolvementsContextProvider`, nova coluna **Relatante** (com tag **Anônimo** quando sem `whistleblower`) e linhas clicáveis (`onRow` + `cursor: pointer`).

#### Descoberta durante Smoke Test na API Local
- Ao consultar `GET /records/1/involvements` no container local, observou-se que o envolvimento `whistleblower` (`person_id: 1`) retornou `"person": null` com `"is_anonymous": false` (pessoa excluída via soft-delete).
- `getWhistleblowerNames` foi ajustado para usar fallback `Pessoa #<person_id>` quando `person` vier `null`, mantendo a coluna **Relatante** consistente com o modal e com o `is_anonymous` calculado pelo servidor.

#### Resultados das Verificações
- **Vitest (`docker compose exec -T frontend pnpm test`):** `18/18` testes passaram (`11` em `involvement.helper.test.ts` + `7` em `service.helper.test.ts`).
- **TypeScript (`pnpm lint:tsc`):** passou com `0` erros.
- **ESLint (`pnpm lint`):** `0` erros e `0` warnings em todos os arquivos criados/modificados.
- **Vite Build (`pnpm exec vite build`):** build concluído em `16.03s`.
- **Integridade do `server/` (`git diff --stat server/`):** `0` arquivos modificados.

---

## Turno 5 — Exportação da Conversa em `/docs`

### Usuário
> Preciso que voce gere para mim no /docs nossa conversa

### Agente
Gerou este arquivo em `docs/ai-conversation-involvement.md` contendo o histórico fiel dos prompts, decisões técnicas, implementação e resultados de validação.

---

## Turno 6 — Cadastro de Envolvidos na Criação de Novo Relato

### Usuário
> Ao cadastrar um novo relato eu preciso que seja possível também cadastrar um envolvido

### Agente — Implementação e Validação
1. Confirmou que `POST /records` retorna o objeto `record` recém-criado com seu `id` (`response.data.record.id`).
2. Adicionou os helpers `isDraftListAnonymous` e `mergePendingDraftInvolvement` em `client/src/domain/Involvement/involvement.helper.ts`, com mais 4 testes unitários em `involvement.helper.test.ts`.
3. Criou `client/src/domain/Involvement/components/DraftInvolvementsSection.tsx` permitindo adicionar (opcionalmente) 0, 1 ou vários envolvidos durante a criação de um relato, com:
   - Busca por nome/CPF no `Select` de pessoas;
   - Pessoas já adicionadas exibidas como `— Já vinculada` e `disabled: true`;
   - Tag dinâmica de **Relato anônimo** / **Relato identificado** conforme a presença de `whistleblower`;
   - Remoção de itens do rascunho antes do envio.
4. Atualizou `client/src/domain/record/components/CreateRecordModal.tsx` para:
   - Validar caso o usuário preencha apenas Pessoa ou apenas Tipo sem completar o outro campo;
   - Incluir automaticamente uma seleção completa pendente mesmo se o usuário clicar direto em **Cadastrar** sem clicar em **Adicionar** antes;
   - Criar o relato via `createRecord` e vincular todos os envolvidos via `createInvolvement(createdRecordId, ...)` em paralelo, atualizando a tabela em seguida via `fetchRecords()`.
5. Revalidou tudo no container `frontend`: `22/22` testes passando, `tsc --noEmit` limpo, `eslint` com `0` erros/warnings nos arquivos tocados, `vite build` concluído em `15.57s` e `server/` 100% intocado.
