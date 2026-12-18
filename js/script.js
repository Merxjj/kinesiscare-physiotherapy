/**
 * KinesisCare Physiotherapy & Rehabilitation Center
 * Shared UI interactions & Contact Form Validation (ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initContactForm();
});

/**
 * Adds subtle elevation to the sticky navbar when the page is scrolled.
 */
function initNavbarScroll() {
  const navbar = document.querySelector('.kc-navbar');
  if (!navbar) return;

  const toggleScrolled = () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  toggleScrolled();
  window.addEventListener('scroll', toggleScrolled, { passive: true });
}

/**
 * Initializes the Contact & Appointment Enquiry form with accessible
 * blur/input/submit validation, phone/email checks, and confirmation state.
 */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const nameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('emailAddress');
  const phoneInput = document.getElementById('phoneNumber');
  const enquirySelect = document.getElementById('enquiryType');
  const appointmentFields = document.getElementById('appointmentFields');
  const serviceSelect = document.getElementById('preferredService');
  const dateInput = document.getElementById('preferredDate');
  const messageInput = document.getElementById('message');
  const submitBtn = document.getElementById('submitBtn');
  const successBox = document.getElementById('formSuccess');
  const resetBtn = document.getElementById('sendAnotherBtn');
  const summaryText = document.getElementById('successSummary');

  // Set minimum selectable date to today for appointment requests
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  // Pre-select Appointment Enquiry when navigated via ?type=appointment
  const params = new URLSearchParams(window.location.search);
  if (params.get('type') === 'appointment' && enquirySelect) {
    enquirySelect.value = 'appointment';
  }

  const toggleAppointmentFields = () => {
    if (!appointmentFields || !enquirySelect) return;
    const isAppointment = enquirySelect.value === 'appointment';
    appointmentFields.classList.toggle('d-none', !isAppointment);
  };

  toggleAppointmentFields();
  if (enquirySelect) {
    enquirySelect.addEventListener('change', toggleAppointmentFields);
  }

  const validators = {
    fullName: (value) => {
      const trimmed = value.trim();
      if (!trimmed) return 'Please enter your full name.';
      if (trimmed.length < 2) return 'Name must be at least 2 characters long.';
      return '';
    },
    emailAddress: (value) => {
      const trimmed = value.trim();
      if (!trimmed) return 'Please enter your email address.';
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailPattern.test(trimmed)) {
        return 'Please enter a valid email address (e.g., name@example.com).';
      }
      return '';
    },
    phoneNumber: (value) => {
      const trimmed = value.trim();
      if (!trimmed) return 'Please enter your phone number.';
      const digitsOnly = trimmed.replace(/\D/g, '');
      const allowedChars = /^[+\d\s()-]+$/;
      if (!allowedChars.test(trimmed) || digitsOnly.length < 10 || digitsOnly.length > 15) {
        return 'Please enter a valid 10 to 15 digit phone number.';
      }
      return '';
    },
    message: (value) => {
      const trimmed = value.trim();
      if (!trimmed) return 'Please enter your message or symptoms.';
      if (trimmed.length < 10) {
        return 'Please provide at least 10 characters so our team can assist you.';
      }
      return '';
    },
  };

  const fields = [nameInput, emailInput, phoneInput, messageInput];
  const touched = new WeakSet();

  const validateField = (input) => {
    const validator = validators[input.id];
    if (!validator) return true;

    const errorMsg = validator(input.value);
    const errorEl = document.getElementById(`${input.id}Error`);
    const isValid = errorMsg === '';

    input.classList.toggle('is-invalid', !isValid);
    input.classList.toggle('is-valid', isValid);
    input.setAttribute('aria-invalid', isValid ? 'false' : 'true');

    if (errorEl) {
      const textSpan = errorEl.querySelector('.error-text');
      if (textSpan) textSpan.textContent = errorMsg;
      errorEl.classList.toggle('is-visible', !isValid);

      if (!isValid) {
        input.setAttribute('aria-describedby', errorEl.id);
      } else {
        input.removeAttribute('aria-describedby');
      }
    }

    return isValid;
  };

  // Validate on blur (after interaction) and clear/re-check on input
  fields.forEach((field) => {
    if (!field) return;
    field.setAttribute('aria-invalid', 'false');

    field.addEventListener('blur', () => {
      touched.add(field);
      validateField(field);
    });

    field.addEventListener('input', () => {
      if (touched.has(field) || field.classList.contains('is-invalid')) {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let firstInvalidField = null;
    let allValid = true;

    fields.forEach((field) => {
      if (!field) return;
      touched.add(field);
      const valid = validateField(field);
      if (!valid && !firstInvalidField) {
        firstInvalidField = field;
      }
      if (!valid) allValid = false;
    });

    if (!allValid) {
      if (firstInvalidField) firstInvalidField.focus();
      return;
    }

    // Prevent double submission & show brief loading state
    const originalBtnHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML =
      '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Sending Request...';

    setTimeout(() => {
      const isAppointment = enquirySelect && enquirySelect.value === 'appointment';
      const chosenService = serviceSelect ? serviceSelect.value : '';
      const chosenDate = dateInput ? dateInput.value : '';

      if (summaryText) {
        if (isAppointment) {
          const datePart = chosenDate ? ` for ${chosenDate}` : '';
          summaryText.textContent = `Thank you, ${nameInput.value.trim()}. Your appointment enquiry (${chosenService})${datePart} has been received. Our care coordinator will call you at ${phoneInput.value.trim()} within 2 business hours.`;
        } else {
          summaryText.textContent = `Thank you, ${nameInput.value.trim()}. We have received your message and will reply to ${emailInput.value.trim()} shortly.`;
        }
      }

      form.classList.add('d-none');
      if (successBox) {
        successBox.classList.remove('d-none');
        successBox.focus();
      }

      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }, 500);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      fields.forEach((field) => {
        if (!field) return;
        touched.delete(field);
        field.classList.remove('is-invalid', 'is-valid');
        field.setAttribute('aria-invalid', 'false');
        field.removeAttribute('aria-describedby');
        const errorEl = document.getElementById(`${field.id}Error`);
        if (errorEl) errorEl.classList.remove('is-visible');
      });

      toggleAppointmentFields();
      if (successBox) successBox.classList.add('d-none');
      form.classList.remove('d-none');
      if (nameInput) nameInput.focus();
    });
  }
}
