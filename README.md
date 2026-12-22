# NEXUS — publicação pelo iPhone
1. No app Arquivos, toque no ZIP para extrair.
2. No Safari, abra o repositório > Add file > Upload files. Envie index.html, sw.js, manifest.webmanifest, os três icon-*.png e README.md, todos na raiz. NÃO envie nexus-rotina-PRIVADA.json.
3. Commit changes.
4. Settings > Pages > Deploy from a branch > main > / (root) > Save. Não precisa de Actions.
5. Após alguns minutos, abra https://rafasouzz00.github.io/Nexus-App/
6. Compartilhar > Adicionar à Tela de Início.
7. Abra pelo ícone, toque em ⚙︎ > Importar backup > nexus-rotina-PRIVADA.json. Importe no app instalado, pois ele pode não compartilhar dados com o Safari.
8. Offline: abra uma vez com internet, ative o modo avião e reabra.
Backup: exporte com frequência. Importar substitui os dados.

## Ainda não incluído
Login (Supabase), Notion e sincronização (exigem backend), perfil de férias, seleção de cultos (adicione em Rotina), filtros do histórico, comparação gráfica por semana/categoria, fuso e cidade configuráveis.
