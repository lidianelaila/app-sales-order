# Documentação Técnica

## Instruções de Execução

O projeto pode ser executado por meio do Docker Compose, que provisiona os serviços necessários para a aplicação.

```bash
docker compose up --build
```

Após a inicialização dos containers, o projeto roda nas seguintes portas:

* Frontend: http://localhost
* Backend/API: http://localhost:3000
* Swagger: http://localhost:3000/api/docs
* PostgreSQL: http://localhost:5432

Obs.: antes de iniciar o projeto, verifique se não há outros serviços utilizando as portas 80, 3000 e 5432, para evitar falhas na inicialização dos containers.

---

## Tecnologias Utilizadas

### Backend

* Node.js
* TypeScript
* NestJS
* TypeORM
* PostgreSQL
* Swagger

### Frontend

* React
* TypeScript
* Vite
* CoreUI React

### Infraestrutura

* Docker
* Docker Compose
* PostgreSQL

---

## Decisões Arquiteturais

A solução foi organizada com separação de responsabilidades entre frontend, backend e banco de dados.

No backend, foi adotada uma estrutura modular baseada em entidades de domínio, services, controllers, DTOs e repositories. Essa organização facilita a manutenção, os testes e a evolução futura da aplicação.

No frontend, foi utilizado React com TypeScript e CoreUI, priorizando uma interface administrativa simples e funcional. As telas foram estruturadas para refletir o fluxo operacional da Ordem de Venda, incluindo criação, listagem, detalhes, atualização de status e agendamento.

Para acelerar o desenvolvimento e concentrar esforços nas funcionalidades solicitadas pelo desafio, foi utilizado um template base do CoreUI como ponto de partida. Em função dessa abordagem, podem existir arquivos, componentes, estilos ou configurações não utilizados diretamente pela aplicação final e poderiam ser removidos em uma etapa posterior de refinamento e limpeza do projeto.

---

## Estratégia de Modelagem do Domínio

O domínio foi modelado a partir das principais entidades do processo de gestão de Ordens de Venda:

* Cliente
* Tipo de Transporte
* Item
* Ordem de Venda
* Itens da Ordem de Venda
* Agendamento de Entrega
* Auditoria

A Ordem de Venda representa o núcleo do processo e possui relacionamento com cliente, tipo de transporte, itens e agendamento.

---

## Estratégia de Persistência

Foi utilizado PostgreSQL como banco de dados relacional, com TypeORM para mapeamento das entidades e controle das relações.

A modelagem prioriza consistência e rastreabilidade. As principais tabelas possuem campos de criação e atualização, e eventos relevantes são registrados na tabela de auditoria.

A auditoria registra:

* Entidade afetada
* Tipo da ação
* Estado anterior
* Estado posterior
* Data e hora do evento
* Usuário responsável pela operação

Para o escopo deste desafio, o campo de usuário da auditoria foi implementado com um valor fixo, permitindo demonstrar a estrutura de rastreabilidade das operações realizadas no sistema. Em um cenário produtivo, esse dado seria obtido automaticamente a partir do usuário autenticado na aplicação, garantindo a identificação real do responsável por cada alteração registrada.

---

## Estratégia de Testes

Foram implementados testes focados nas regras relacionadas à ordem de venda e ao mecanismo de auditoria.

Os testes cobrem os seguintes cenários:

### Criação de Ordem de Venda

Valida a criação de uma Ordem de Venda contendo itens associados, garantindo que:

* A ordem seja persistida corretamente.
* Os itens sejam vinculados à ordem criada.
* O evento de auditoria `SALES_ORDER_CREATED` seja registrado.
* As informações essenciais da operação sejam armazenadas para rastreabilidade.

Esse teste assegura que o processo inicial de criação da ordem funcione corretamente e que a auditoria registre o evento esperado.

### Atualização de Status

Valida uma transição de status permitida no fluxo de negócio:

```text
CRIADA → PLANEJADA
```

O teste verifica que:

* A alteração de status é executada com sucesso.
* A regra de transição válida é respeitada.
* O evento de auditoria `STATUS_CHANGED` é registrado.
* Os estados anterior e posterior são armazenados corretamente na auditoria.

Esse cenário garante que o controle de status da Ordem de Venda esteja funcionando conforme as regras definidas e que todas as alterações relevantes sejam devidamente auditadas.

Os testes implementados têm como objetivo validar os comportamentos mais críticos da aplicação, especialmente aqueles relacionados à consistência dos dados e à rastreabilidade das operações realizadas pelos usuários.

---

## Considerações sobre Escalabilidade

A estrutura modular do backend permite a evolução independente das principais áreas do sistema.

A separação entre Ordens de Venda, Agendamentos, Itens e Auditoria facilita futuras melhorias, como:

* Paginação em consultas de alto volume
* Filtros mais avançados
* Controle de permissões por perfil
* Histórico completo de agendamentos
* Processamento assíncrono de eventos
* Integração com sistemas externos

---

## Considerações sobre Performance

As consultas foram construídas considerando o volume esperado para o desafio técnico.

Em um cenário produtivo, alguns pontos poderiam ser evoluídos:

* Implementação de paginação em todas as listagens
* Criação de índices para campos usados em filtros
* Redução de joins desnecessários
* Seleção explícita de colunas retornadas pela API
* Cache para indicadores do dashboard
* Pré-processamento de métricas operacionais

---

## Trade-offs Assumidos

### Histórico de Agendamento

Foi mantido apenas o agendamento atual da Ordem de Venda.

Em um cenário real, seria recomendável manter um histórico completo de agendamentos. Para o escopo do desafio, as alterações de agendamento são registradas na auditoria, reduzindo a complexidade da modelagem sem perder rastreabilidade.

### Autenticação

A autenticação não foi implementada para priorizar as funcionalidades centrais do desafio.

A solução foi pensada para permitir futura evolução com usuários, perfis de acesso e identificação do responsável por cada operação auditável.

Como consequência, os registros de auditoria utilizam atualmente um usuário fixo para representar o responsável pelas ações executadas. Em uma implementação futura com autenticação e autorização, esse campo passaria a ser preenchido automaticamente com as informações do usuário autenticado.

### Dashboard

As métricas do dashboard são calculadas diretamente a partir dos dados transacionais.

Em um ambiente com maior volume de dados, seria recomendável utilizar cache, views materializadas ou tabelas de agregação para melhorar o tempo de resposta.

### Fluxo de Status

Foi implementado apenas o fluxo principal solicitado no desafio, mas estados excepcionais, como cancelamento, devolução ou rejeição, não foram incluídos para manter o foco nos requisitos principais.

### Paginação

A paginação não foi implementada em todas as consultas neste momento.

No entanto, a estrutura da API permite a inclusão futura de paginação, filtros e ordenação para evitar o carregamento excessivo de dados.

### Gerenciamento de Estado no Frontend

Para manter a implementação mais simples e alinhada ao escopo do desafio, não foi adotada uma biblioteca dedicada para gerenciamento global de estado.

O estado da aplicação foi tratado utilizando os recursos nativos do React, suficientes para o volume e a complexidade das funcionalidades implementadas.

Em um projeto corporativo ou de maior porte, seria recomendável a utilização de soluções como Redux ou Zustand para centralização do estado, melhor organização das regras de negócio no frontend, compartilhamento eficiente de dados entre componentes e maior escalabilidade da aplicação.

### Internacionalização (i18n)

A aplicação foi desenvolvida inicialmente em português, sem uma camada dedicada de internacionalização.

Em uma evolução futura, seria recomendável a adoção de uma estratégia de i18n para permitir suporte a múltiplos idiomas, centralização de textos da interface e maior facilidade de manutenção e expansão para diferentes mercados.

### Geração de Códigos de Identificação

Os códigos exibidos na interface para entidades como Clientes, Tipos de Transporte e demais registros foram implementados de forma simplificada para o desafio.

Atualmente, esses identificadores são gerados a partir da combinação do ID do banco de dados com uma sequência de caracteres definida na aplicação. Em um cenário produtivo, seria recomendável adotar uma estratégia mais robusta e desacoplada da chave primária, garantindo maior padronização, legibilidade e flexibilidade para integrações futuras.

### Utilização de Template Base

Para acelerar a entrega e manter o foco nos requisitos funcionais do desafio, foi utilizado um template base do CoreUI como estrutura inicial do frontend.

Como consequência, o projeto pode conter arquivos, componentes, páginas, estilos ou configurações herdados do template que não são utilizados pela aplicação final. A remoção desses artefatos foi considerada uma atividade de refinamento posterior e não impacta o funcionamento ou a avaliação das funcionalidades implementadas.

### Reaproveitamento de Código

Alguns trechos do frontend podem ser evoluídos para componentes mais genéricos e reutilizáveis.

Durante o desenvolvimento, foi priorizada a entrega das funcionalidades principais do desafio. Em uma evolução futura, componentes como cards, filtros, tabelas e badges de status poderiam ser abstraídos para maior reaproveitamento.

### API REST

Algumas consultas da API podem ser otimizadas futuramente com seleção explícita de colunas, redução de joins e criação de endpoints específicos para consultas resumidas.

Essa decisão foi tomada para realizar a implementação principal dentro do prazo do desafio.
