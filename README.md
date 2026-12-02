# Extrator SIGOS

Extensão de navegador (Chrome/Edge, Manifest V3) que exporta em massa as respostas de **Baixa** dos **Serviços Encerrados** do SIGOS para uma planilha Excel (`.xlsx`), com download opcional das **fotos** de cada OS.

> Ferramenta de leitura/exportação: **não cria, edita nem apaga** nada no SIGOS. Funciona a partir da sua sessão já logada no sistema.

## ⚙️ Configuração (obrigatória antes de usar)

Os endereços do SIGOS **não ficam no repositório**. Antes de rodar:

1. **Crie o `config.js`** a partir do exemplo:
   ```bash
   cp config.example.js config.js
   ```
   e preencha com os hosts do seu ambiente (`site`, `api`, `pagePath`).
2. **Edite o `manifest.json`** e troque os `SEU-SIGOS.com.br` em `host_permissions` pelos hosts reais do seu SIGOS (mantenha `*.blob.core.windows.net` se as fotos ficarem no Azure Blob).

> `config.js` está no `.gitignore` — os valores reais ficam só na sua máquina.

## Instalação (modo desenvolvedor)

1. Clone este repositório e faça a configuração acima.
2. Abra `chrome://extensions` (ou `edge://extensions`).
3. Ative o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a pasta do projeto.

## Uso

1. Faça login no SIGOS e abra a tela de **Serviços Encerrados**.
2. Clique no ícone da extensão para abrir o painel.
3. Escolha **Data inicial** e **Data final** (até 30 dias — limite do SIGOS).
4. (Opcional) Marque **Baixar fotos** e escolha uma pasta.
5. Clique em **Iniciar extração** e aguarde.
6. Clique em **Baixar Excel**.

## Observações

- **Links das fotos:** são relativos; mantenha o `.xlsx` e as pastas `OS_` juntos, em pasta **local** (fora do OneDrive), e abra no Excel desktop — senão os links podem resolver como URL e dar 404.
- **Períodos longos:** rode em blocos de até 30 dias.
- **Sessão:** se o login expirar durante a extração, as consultas falham — basta logar de novo.

## Arquivos

| Arquivo | Papel |
|---|---|
| `manifest.json` | Configuração e permissões da extensão |
| `config.example.js` | Modelo de configuração (copie para `config.js`) |
| `background.js` | Service worker: injeta os scripts e baixa as fotos (fura o CORS no MV3) |
| `network.js` | Intercepta as chamadas do SIGOS e extrai referências de foto |
| `extract.js` | Painel, orquestração, leitura das telas e geração do Excel |
| `excel.js` | Gera o `.xlsx` (sem dependências) com suporte a hyperlinks |

## Aviso

Uso interno. Respeite as políticas de acesso e privacidade dos dados do SIGOS. Não versione dados reais, credenciais nem os hosts internos.
