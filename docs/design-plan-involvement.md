# Design plan: Involvement

## Contexto e entendimento do problema

People

- **Objetivo do Negócio** Possibilitar vincular pessoas aos relatos e verificar o seu nível de envolvimento
- **O que está no escopo (In-Scope):**
    - Adicionar pessoas nos relatos definindo seu tipo de envolvimento
    - Consultar os envolvidos
    - A pessoa só pode ter um tipo de envolvimento por relato
    - Para um relato ser considerado anônimo o envolvido precisa ser vazio
- **Tipos de Envolvimento**
    - whistleblower (Relatante).
    - witness (Testemunha).
    - victim (Vítima).
    - denounced (Denunciado).
- **Validações**
    - Vincular uma pessoa a um relato com um tipo de envolvimento e verificar o vínculo.
    - Verificar se um relato sem envolvido (do tipo relatante) é identificado como anônimo.
    - Testar um cenário de falha relevante (por exemplo, dado obrigatório ausente ou vínculo inválido).
