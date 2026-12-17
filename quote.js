// Quick quote form on the product pages. Every request goes to BOTH Web3Forms and FormSubmit
// (same as the contact page), so enquiries keep arriving at kulwinderbassi5@gmail.com.
document.querySelectorAll('.quick-quote-form').forEach(function (form) {
  var started = false;
  form.addEventListener('input', function () {
    if (!started && typeof gtag === 'function') { gtag('event', 'form_start', { form_name: 'quick_quote' }); }
    started = true;
  });
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var btn = form.querySelector('button[type=submit]');
    var ok = form.querySelector('.form-success');
    var bad = form.querySelector('.form-error');
    ok.style.display = 'none'; bad.style.display = 'none';
    var fd = new FormData(form);
    if (fd.get('botcheck')) return;
    var name = (fd.get('name') || '').trim();
    var phone = (fd.get('phone') || '').trim();
    if (!name || phone.replace(/\D/g, '').length < 7) {
      bad.textContent = 'Please enter your name and a phone number so we can reach you.';
      bad.style.display = 'block';
      return;
    }
    btn.textContent = 'Sending...'; btn.disabled = true;
    var fields = ['name', 'phone', 'email', 'interest', 'message', 'page'];
    var subject = 'New quote request (' + (fd.get('interest') || 'website') + ') – Modern Furniture Gallery website';
    var toWeb3 = new FormData();
    toWeb3.append('access_key', '1d688d61-2c9a-450a-a7b9-8afde26c04c3');
    toWeb3.append('subject', subject);
    toWeb3.append('from_name', 'Modern Furniture Gallery Website');
    fields.forEach(function (k) { toWeb3.append(k, fd.get(k) || ''); });
    var toGmail = new FormData();
    toGmail.append('_subject', subject);
    toGmail.append('_template', 'table');
    toGmail.append('_captcha', 'false');
    fields.forEach(function (k) { toGmail.append(k, fd.get(k) || ''); });
    async function send(url, body) {
      var r = await fetch(url, { method: 'POST', headers: { 'Accept': 'application/json' }, body: body });
      var d = await r.json();
      if (!(d.success === true || d.success === 'true')) throw new Error('not delivered');
      return true;
    }
    var results = await Promise.allSettled([
      send('https://api.web3forms.com/submit', toWeb3),
      send('https://formsubmit.co/ajax/kulwinderbassi5@gmail.com', toGmail)
    ]);
    if (results.some(function (r) { return r.status === 'fulfilled'; })) {
      ok.style.display = 'block';
      if (typeof gtag === 'function') gtag('event', 'generate_lead', { form_name: 'quick_quote', currency: 'CAD', value: 1 });
      form.reset();
    } else {
      bad.textContent = 'Something went wrong. Please call us at (905) 956-9200.';
      bad.style.display = 'block';
      if (typeof gtag === 'function') gtag('event', 'form_error', { form_name: 'quick_quote' });
    }
    btn.textContent = 'Send my quote request'; btn.disabled = false;
  });
});
