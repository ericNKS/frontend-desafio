# Design plan: People

## Contexto e entendimento do problema

- **Objetivo do Negócio** Para evoluir o produto, é preciso existir um cadastro de pessoas de forma separada das empresas, permitindo reutiliza o cadastro para outros fins. Além disso é necessário que o cadastro de pessoa possa estar em diversos relatórios e em papéis diferentes
- **O que está no escopo (In-Scope):**
    - Pessoas pertencem ao sistema, não a uma empresa específico
    - O CPF deve ser único no sistem
    - O membro de comitê consegue cadastrar e consultar pessoa
    - Não deve ser possível cadastrara mesma pessoa duas vezes
- **Requisitos de campos**
    - Nome completo
    - CPF
    - E-mail
    - Data de Nascimento
- **Validações**
    - Cadastrar uma nova pessoa e verificar que ela aparece na listagem.
    - Tentar cadastrar uma pessoa com CPF já existente e verificar a validação.
