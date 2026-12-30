# Aplicativo de triagem de alertas

Protótipo de aplicativo para registrar a triagem e a fiscalização dos alertas de desmatamento no Espírito Santo, no lugar de uma planilha. Quem faz a triagem registra a resposta, e os órgãos que acompanham o programa veem o resultado no painel.

**Os dados desta pasta são fictícios.** O protótipo não tem vínculo com sistemas oficiais.

## Como abrir

Baixe o repositório e abra `aplicativo/index.html` no navegador. Não há nada para instalar. O que for registrado fica salvo só naquele navegador.

## O que ele faz

| Tela | Para quê |
| :--- | :--- |
| Montar fila | Compara, pelo código, o relatório de alertas da plataforma com a planilha de controle. O que é desmatamento e ainda não foi triado vira a fila. |
| Triar | Mostra um alerta por vez, em ordem de prioridade, com o motivo da prioridade. |
| Registros | Corrige e completa registros em um formulário que recusa datas e valores errados. |
| Enviar em lote | Confere e importa vários registros de uma vez, em CSV. |
| Painel | Mostra o funil do alerta à infração, o território, a evolução mensal e os alertas parados. |

Em "Ver como", a opção "Órgão que acompanha" mostra só a consulta.

## Regras do painel

As definições são as mesmas do painel em Power BI deste projeto:

- **Triado:** todo alerta que já tem resposta.
- **Enviado a campo:** aguardando fiscalização ou já fiscalizado.
- **Fiscalização em até 90 dias:** parcela da área dos alertas publicados há 90 dias ou mais, sem os descartados na triagem.
- **Datas:** alertas contam pela publicação; multas e embargos, pela fiscalização.

## Dados reais

O aplicativo lê um arquivo opcional, `aplicativo/dados.json`, preparado a partir da camada ouro dos notebooks. **Esse arquivo nunca entra no repositório** e está no `.gitignore`. Sem ele, o aplicativo abre com os dados fictícios.

## Testes

```
node --test aplicativo/testes/logica.test.js
```

Os testes cobrem as contas do funil e do território, o filtro de período, a validação do formulário e a montagem da fila.

## Limites

- A prioridade da fila vem de regras fixas. Ainda não há modelo de aprendizado de máquina nem agente de IA.
- O perfil em "Ver como" só muda a tela. Não é controle de acesso.
- Alertas carregados por um relatório entram nas contas, mas não aparecem no mapa.
- Aberto pelo arquivo, o aplicativo não compartilha registros entre computadores.

## Próxima etapa

Versão online, com banco PostgreSQL, uma API e login por órgão. Senhas e endereço do banco ficarão fora do código.

## Fonte

Limites municipais do IBGE, na versão de [tbrugz/geodata-br](https://github.com/tbrugz/geodata-br) (CC0), simplificados para o mapa.
