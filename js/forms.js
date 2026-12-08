/*
 * Almila Grup site formları -> Convotify paneli.
 *
 * Her <form data-almila-form name="..."> Convotify web sitesi SDK'sı ile
 * gönderilir (her sayfadaki sdk/v2/loader.js etiketi yükler). Formun adı
 * panelde eklenen formla aynı olmalı (Web Sitesi > Formlar).
 * Tarayıcı bu formları kendisi göndermez; bilgiler adres çubuğuna yazılmaz.
 */
(function () {
    'use strict';

    var TEXT = {
        sending: 'Gönderiliyor…',
        sent: 'Teşekkürler! Mesajınız iletildi, en kısa sürede size dönüş yapacağız.',
        failed: 'Üzgünüz, mesajınız gönderilemedi. Lütfen tekrar deneyin ya da 0850 888 0 999 numarasından bize ulaşın.'
    };

    function show(form, text, ok) {
        var box = form.querySelector('.form-status');
        if (!box) return;
        box.textContent = text;
        box.style.display = 'block';
        box.style.color = ok === true ? '#198754' : (ok === false ? '#dc3545' : '');
    }

    function sdkForms() {
        var sdk = window.MHSWebsiteSDK;
        return sdk && sdk.forms ? sdk.forms : null;
    }

    // SDK ayarlarını sayfa yüklendikten sonra okur; biraz bekle.
    function whenReady(callback) {
        if (sdkForms()) { callback(sdkForms()); return; }
        var done = false;
        function finish() {
            if (done) return;
            done = true;
            document.removeEventListener('mhs:sdk-ready', finish);
            callback(sdkForms());
        }
        document.addEventListener('mhs:sdk-ready', finish);
        setTimeout(finish, 5000);
    }

    function onSubmit(event) {
        var form = event.target;
        if (!form || form.tagName !== 'FORM' || !form.hasAttribute('data-almila-form')) return;
        event.preventDefault();
        if (form.getAttribute('data-sending') === '1') return;
        form.setAttribute('data-sending', '1');
        show(form, TEXT.sending, null);
        whenReady(function (forms) {
            var sent = forms ? forms.send(form) : Promise.resolve(false);
            sent.then(function (ok) {
                form.removeAttribute('data-sending');
                show(form, ok ? TEXT.sent : TEXT.failed, !!ok);
            }, function () {
                form.removeAttribute('data-sending');
                show(form, TEXT.failed, false);
            });
        });
    }

    // Yakalama aşaması: SDK'nın kendi dinleyicisinden önce çalışır; SDK bu gönderime karışmaz.
    document.addEventListener('submit', onSubmit, true);
})();
