document.addEventListener('DOMContentLoaded', function () {
  const form = document.querySelector('#donation-form');
  const status = document.querySelector('#donation-status');
  const submitButton = form?.querySelector('button[type="submit"]');

  if (!form || !status || !submitButton) {
    return;
  }

  const amountInput = form.querySelector('#amount');
  const submitLabel = submitButton.querySelector('span');
  const presetButtons = document.querySelectorAll('[data-donation-amount]');
  const customButton = document.querySelector('[data-donation-custom]');

  const updateSelectedAmount = () => {
    presetButtons.forEach(button => {
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.donationAmount === amountInput.value)
      );
    });
    customButton?.setAttribute(
      'aria-pressed',
      String(!Array.from(presetButtons).some(
        button => button.dataset.donationAmount === amountInput.value
      ))
    );
  };

  presetButtons.forEach(button => {
    button.addEventListener('click', () => {
      amountInput.value = button.dataset.donationAmount;
      updateSelectedAmount();
      amountInput.focus();
    });
  });

  customButton?.addEventListener('click', () => {
    amountInput.value = '';
    updateSelectedAmount();
    amountInput.focus();
  });

  amountInput.addEventListener('input', updateSelectedAmount);

  const setStatus = message => {
    status.textContent = message;
    status.hidden = !message;
  };

  const callback = new URLSearchParams(window.location.search);
  if (callback.get('donation') === 'callback') {
    const reference = callback.get('reference');
    if (!reference) {
      setStatus('We could not read the payment reference. Please contact CARE Initiative for help.');
      return;
    }

    setStatus('Confirming your donation securely…');
    status.focus();
    fetch(`/api/donations/verify?reference=${encodeURIComponent(reference)}`)
      .then(async response => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Donation status could not be confirmed.');
        }
        return result;
      })
      .then(result => {
        if (result.status === 'success') {
          const amount = new Intl.NumberFormat('en-KE').format(result.amount);
          setStatus(`Thank you for your KES ${amount} donation. Your payment has been confirmed.`);
          window.history.replaceState({}, '', window.location.pathname + window.location.hash);
        } else if (result.status === 'failed') {
          setStatus('The payment was not completed. You can try again or contact CARE Initiative.');
          window.history.replaceState({}, '', window.location.pathname + window.location.hash);
        } else {
          setStatus('Your payment is still processing. Refresh this page in a moment to check again.');
        }
      })
      .catch(error => {
        setStatus(`${error.message} Refresh this page to retry.`);
      });
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    setStatus('');

    if (!form.reportValidity()) {
      return;
    }

    const formData = new FormData(form);
    const name = [
      formData.get('firstName'),
      formData.get('lastName'),
    ].filter(Boolean).join(' ').trim();

    submitButton.disabled = true;
    submitButton.setAttribute('aria-busy', 'true');
    submitLabel.textContent = 'Opening secure checkout…';

    try {
      const response = await fetch('/api/donations/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: formData.get('email'),
          amount: Number(formData.get('amount')),
          cause: formData.get('cause'),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Secure checkout could not be started.');
      }

      window.location.assign(result.authorizationUrl);
    } catch (error) {
      setStatus(error.message || 'Secure checkout could not be started. Please try again.');
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-busy');
      submitLabel.textContent = 'Continue to secure checkout';
    }
  });

  updateSelectedAmount();
});
