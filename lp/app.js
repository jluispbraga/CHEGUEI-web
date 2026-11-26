(function () {
  var form = document.getElementById('lead-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var button = form.querySelector('button[type="submit"]');

  function show(message, ok) {
    status.textContent = message;
    status.className = ok ? 'ok' : 'err';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var data = new FormData(form);
    var payload = {
      name: data.get('name'),
      email: data.get('email'),
      company: data.get('company') || '',
      message: data.get('message') || '',
      consent: form.elements.consent.checked,
      website: data.get('website') || ''
    };
    button.disabled = true;
    show('Enviando...', true);
    fetch(form.dataset.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        if (response.status === 429) throw new Error('Muitas tentativas. Tente novamente mais tarde.');
        if (!response.ok) throw new Error('Não foi possível enviar. Confira os campos e tente de novo.');
        form.reset();
        show('Recebemos seu contato. Retornaremos em breve!', true);
      })
      .catch(function (error) {
        show(error.message || 'Falha de conexão. Tente novamente.', false);
      })
      .finally(function () {
        button.disabled = false;
      });
  });
})();
