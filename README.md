# 🥗 Recomposição Fitness

App **100% grátis** de recomposição corporal, bonitinho e organizado, com 5 abas: **Início · Dieta · + · Medidas · Fotos**.

## 📱 Usar agora

- **Android (APK normal, instalar direto):** https://github.com/blogeaimenina/recomposicao-fitness/releases/latest — baixe `recomposicao-fitness-v1.0.0.apk`, abra o arquivo e permita instalar. Compartilhe esse link com quem quiser.
- **iPhone / navegador (mesmo app):** https://blogeaimenina.github.io/recomposicao-fitness/ — no Safari, toque em Compartilhar → Adicionar à Tela de Início.

O APK abre o mesmo app web, então **atualizar dentro do app** (Início → Atualizar o app agora) já traz a versão nova; quando houver APK novo, o app avisa e abre o download.

## ✨ O que tem

- Conta com e-mail: cada pessoa vê só os próprios dados.
- Onboarding: sexo, idade, altura, peso, atividade, objetivo e restrições (sem lactose, sem glúten, vegetariano, vegano, sem ovo, sem amendoim, sem peixe...).
- Meta automática de calorias/macros (ex.: 1.800 kcal) e água.
- % de gordura pelo método da Marinha, medidas com silhueta, histórico e gráficos.
- Fotos antes/depois com slider de comparação.
- Diário de refeições e água, minhas receitas com cálculo por porção.
- 10 receitas iniciais, adaptáveis sem lactose.
- Gerador de cardápio pela despensa e orçamento (econômico), com trocar/travar refeições e lista de mercado.

## ☁️ Nuvem (Firebase gratuito) — status honesto

**Ainda NÃO configurada neste repositório** (não há credenciais do Firebase aqui). Sem configurar, os dados ficam no aparelho, separados por e-mail, e o app mostra esse aviso na tela.

Para sincronizar de verdade entre Android, iPhone e navegador, grátis:

1. Crie um projeto em https://console.firebase.google.com (plano Spark, gratuito).
2. Ative **Authentication → E-mail/senha** e **Firestore Database**.
3. Registre um app **Web** e copie o objeto de configuração.
4. No app, abra **Configurar Firebase gratuito**, cole a configuração em JSON e salve. Entre de novo com e-mail e senha: os dados passam a sincronizar na nuvem, separados por conta.

Regras sugeridas do Firestore: cada pessoa só acessa o próprio documento em `usuarios/{uid}` (permitir leitura/escrita apenas quando `request.auth.uid == uid`).

## 🛠️ Desenvolvimento

- Web: `docs/` (GitHub Pages).
- Android: projeto Gradle em `app/` (WebView do mesmo app, com envio de fotos).
- APK: gerado automaticamente pelo GitHub Actions e publicado em Releases.

Versão atual: **1.0.0** · Nada pago, sem assinatura.
