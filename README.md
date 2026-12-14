# Amena

App de saúde mental (iOS e Android) com check-in diário, planta do dia, jornadas com objetivo e conteúdo do Dr. Vinícius e parceiros.

## Stack
- **App:** Expo (React Native) + Expo Router + TypeScript. Um código para iOS, Android e prévia web.
- **Dados no aparelho:** criptografados (XChaCha20-Poly1305); a chave fica no Keychain/Keystore (`expo-secure-store`).
- **Backend (próxima etapa):** Supabase na região São Paulo (Postgres com RLS, login, armazenamento). Sem SDKs de anúncio ou rastreamento.

## Rodar
```bash
npm install
npx expo start        # abre o QR code para o Expo Go no celular
npm run typecheck
npm test              # regras do check-in, planta, risco e jornada
npm run export:web    # prévia web em dist/
```

## Estrutura
- `src/app/` telas (cada arquivo é uma rota)
- `src/domain/` regras sem dependências (check-in, planta, foco do dia, jornadas)
- `src/data/` cofre criptografado e estado do app
- `src/components/` planta, botões, botão de ajuda, bloqueio por biometria
- `src/theme/` "Manhã no quintal" (dia) e "Noite serena" (19h–6h)

## Regras de segurança do produto
- Botão "Preciso de ajuda agora" em todas as telas, inclusive com o app bloqueado.
- Humor muito baixo ou ansiedade ≥ 8 abrem a pergunta de risco; com "sim", nenhum conteúdo é mostrado e a tela de ajuda abre na hora.
- Consentimentos separados (18+, saúde obrigatório, comunidade opcional), retirada a qualquer momento e "apagar todos os meus dados".
