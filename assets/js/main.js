(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};

  /* ---------- Modo rascunho ---------- */
  if (C.modoRascunho) document.body.classList.add("modo-rascunho");

  /* ---------- Ano no rodapé ---------- */
  var ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- Links de WhatsApp ---------- */
  function linkWhatsApp(mensagem) {
    return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(mensagem || C.mensagemPadrao);
  }
  document.querySelectorAll("[data-wa]").forEach(function (el) {
    el.href = linkWhatsApp(el.getAttribute("data-wa") || C.mensagemPadrao);
    el.target = "_blank";
    el.rel = "noopener";
    el.addEventListener("click", function () { registrarEvento("clique_whatsapp", { origem: el.getAttribute("data-origem") || "site" }); });
  });
  document.querySelectorAll("[data-wa-numero]").forEach(function (el) {
    var n = C.whatsapp.replace(/^55/, "");
    el.textContent = n.length >= 10 ? "(" + n.slice(0, 2) + ") " + n.slice(2, n.length - 4) + "-" + n.slice(-4) : n;
  });

  /* ---------- Links do formulário de documentos ---------- */
  document.querySelectorAll("[data-link-documentos]").forEach(function (el) {
    if (!C.linkDocumentos) { el.hidden = true; return; }
    el.href = C.linkDocumentos;
    el.target = "_blank";
    el.rel = "noopener";
    el.addEventListener("click", function () { registrarEvento("clique_envio_documentos", { origem: el.getAttribute("data-origem") || "site" }); });
  });

  /* ---------- Menu móvel ---------- */
  var botaoMenu = document.querySelector(".menu-botao");
  var menuMovel = document.getElementById("menu-movel");
  if (botaoMenu && menuMovel) {
    botaoMenu.addEventListener("click", function () {
      var aberto = menuMovel.classList.toggle("aberto");
      botaoMenu.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
    menuMovel.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menuMovel.classList.remove("aberto");
        botaoMenu.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Eventos de conversão ---------- */
  function registrarEvento(nome, dados) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: nome }, dados || {}));
  }

  /* ---------- Formulário ---------- */
  var form = document.getElementById("form-diagnostico");
  if (form) {
    var status = form.querySelector(".formulario__status");
    var telefone = form.querySelector("#f-whatsapp");
    var blocoDocumentos = form.querySelector(".formulario__documentos");
    function oferecerDocumentos() { if (blocoDocumentos && C.linkDocumentos) blocoDocumentos.hidden = false; }

    telefone.addEventListener("input", function () {
      var d = telefone.value.replace(/\D/g, "").slice(0, 11);
      var r = d;
      if (d.length > 2) r = "(" + d.slice(0, 2) + ") " + d.slice(2);
      if (d.length > 7) r = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4);
      telefone.value = r;
    });

    function mostrar(tipo, texto) {
      status.className = "formulario__status " + tipo;
      status.textContent = texto;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valido = true;
      form.querySelectorAll("[required]").forEach(function (campo) {
        var bloco = campo.closest(".campo");
        var ok = campo.type === "checkbox" ? campo.checked : campo.checkValidity() && campo.value.trim() !== "";
        if (campo.id === "f-whatsapp") ok = campo.value.replace(/\D/g, "").length >= 10;
        if (bloco) bloco.classList.toggle("campo--invalido", !ok);
        if (!ok) valido = false;
      });
      if (!valido) {
        mostrar("erro", "Confira os campos destacados e o aceite da Política de Privacidade.");
        return;
      }

      var dados = new FormData(form);
      registrarEvento("envio_formulario", { segmento: dados.get("segmento"), faturamento: dados.get("faturamento") });

      if (C.formEndpoint) {
        var botao = form.querySelector("button[type=submit]");
        botao.disabled = true;
        fetch(C.formEndpoint, { method: "POST", body: dados, headers: { Accept: "application/json" } })
          .then(function (r) {
            if (!r.ok) throw new Error("Falha no envio");
            form.reset();
            mostrar("ok", "Recebemos seus dados! Um especialista vai falar com você pelo WhatsApp em horário comercial (seg a sex, 8h às 18h).");
            oferecerDocumentos();
          })
          .catch(function () {
            mostrar("erro", "Não conseguimos enviar agora. Fale com a gente direto pelo WhatsApp, no botão verde.");
          })
          .finally(function () { botao.disabled = false; });
      } else {
        var msg =
          "Olá! Quero agendar um diagnóstico financeiro gratuito.\n\n" +
          "Nome: " + dados.get("nome") + "\n" +
          "Empresa: " + (dados.get("empresa") || "-") + "\n" +
          "E-mail: " + dados.get("email") + "\n" +
          "WhatsApp: " + dados.get("whatsapp") + "\n" +
          "Segmento: " + dados.get("segmento") + "\n" +
          "Faturamento mensal: " + dados.get("faturamento");
        window.open(linkWhatsApp(msg), "_blank", "noopener");
        mostrar("ok", "Abrimos o WhatsApp com seus dados já preenchidos. É só enviar a mensagem!");
        oferecerDocumentos();
      }
    });
  }

  /* ---------- Cookies (LGPD) ---------- */
  var CHAVE = "consentimento_cookies";
  var aviso = document.getElementById("cookies");
  function aplicarConsentimento(valor) {
    try { localStorage.setItem(CHAVE, valor); } catch (e) {}
    if (aviso) aviso.classList.remove("visivel");
    if (valor === "aceito" && typeof C.carregarScriptsDeMedicao === "function") C.carregarScriptsDeMedicao();
  }
  var salvo = null;
  try { salvo = localStorage.getItem(CHAVE); } catch (e) {}
  if (salvo === "aceito" && typeof C.carregarScriptsDeMedicao === "function") C.carregarScriptsDeMedicao();
  if (!salvo && aviso) aviso.classList.add("visivel");
  document.querySelectorAll("[data-cookies]").forEach(function (b) {
    b.addEventListener("click", function () { aplicarConsentimento(b.getAttribute("data-cookies")); });
  });
  document.querySelectorAll("[data-abrir-cookies]").forEach(function (b) {
    b.addEventListener("click", function () { if (aviso) aviso.classList.add("visivel"); });
  });
})();
