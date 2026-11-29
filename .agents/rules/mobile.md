# Regras comuns de desenvolvimento Android

O KDS e o Totem são aplicativos Expo/React Native. Use o [ambiente fixado no repositório](../../README.md#executar-localmente) e siga os scripts do [KDS](../../apps/kds/README.md#validação) ou do [Totem](../../apps/totem/README.md#validação). Instale com `npm ci`. Use `npm run android` para gerar e instalar o development build e `npm run start` com o build já instalado. Expo Go não inclui os módulos nativos desses apps.

## Expo e navegação

- Antes de usar APIs de Expo, EAS ou React Native, leia a versão do SDK no manifest do app. Consulte a documentação versionada no padrão `https://docs.expo.dev/versions/v<major>.0.0/` e o [índice do Expo](https://docs.expo.dev/llms.txt) quando precisar de outra referência.
- Use Expo Router. Rotas e layouts ficam em `src/app/`. Componentes, hooks e utilitários ficam fora desse diretório. [Expo Router](https://docs.expo.dev/router/introduction.md)
- Quando a tarefa autorizar dependências, prefira módulos recomendados pelo Expo e use `npx expo install <pacote>` para resolver a versão do SDK. Use `npx expo-doctor` para diagnóstico. Alterar dependências com `npx expo install --fix` é uma ação separada dos checks de CI.
- Com diretórios nativos gerados por Continuous Native Generation, configure mudanças pelos arquivos de app e config plugins. Mudanças em módulo nativo exigem recompilar o development build. [Development builds](https://docs.expo.dev/develop/development-builds/introduction/)
- Para build, assinatura, submissão e atualizações remotas via EAS, consulte o ambiente definido pela entrega. [EAS](https://docs.expo.dev/eas/)

## Validação

Use lint, tipagem, Jest e export Android do app afetado. Em mudanças exclusivamente documentais, aplique a [validação documental](../../CONTRIBUTING.md#2-desenvolvimento-e-validação). Export Metro valida a geração do bundle. Instalação, assinatura e integração física têm ensaios próprios.
