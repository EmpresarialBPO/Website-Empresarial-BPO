/* =========================================================
   CONFIGURAÇÃO — dados de contato e integrações
   Preencha aqui; o site inteiro usa estes valores.
   ========================================================= */
window.SITE_CONFIG = {
  // WhatsApp comercial: só números, com 55 + DDD. Ex.: "5531999998888"
  whatsapp: "5531995764325",            // (31) 99576-4325 (fonte: apresentação institucional nov/2026)

  // Mensagem padrão do botão flutuante
  mensagemPadrao: "Olá! Vim pelo site e quero saber mais sobre o BPO financeiro.",

  // Formulário seguro de envio de documentos (extratos, faturas, faturamento).
  // Aparece depois que o visitante pede o diagnóstico, no "Como funciona" e no rodapé.
  linkDocumentos: "https://empresarialbpo.github.io/Formulario-Documenta-o-Empresarial-BPO/",

  // Envio do formulário:
  //  - vazio ""  → os dados abrem no WhatsApp já preenchidos (funciona sem servidor)
  //  - URL       → envia via POST (Formspree, webhook do CRM, RD Station etc.)
  formEndpoint: "",

  // true = mostra a faixa amarela e os destaques de pendências. Mude para false ao publicar.
  modoRascunho: true,

  // Scripts de medição (Google Ads, Meta Pixel, GA4...). Só rodam se o visitante aceitar cookies.
  // A empresa de leads deve informar os IDs/códigos.
  carregarScriptsDeMedicao: function () {
    // Exemplo (GA4):
    // var s = document.createElement("script");
    // s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX";
    // document.head.appendChild(s);
    // window.dataLayer = window.dataLayer || [];
    // window.gtag = function () { dataLayer.push(arguments); };
    // gtag("js", new Date()); gtag("config", "G-XXXXXXX");
  }
};
