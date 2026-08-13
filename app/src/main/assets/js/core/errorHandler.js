var PediAsistErrorHandler = (function () {
  function notifyUser() {
    if (typeof showToast === 'function') {
      showToast('Beklenmeyen bir sorun oluştu. Lütfen tekrar deneyin.');
    }
  }

  window.addEventListener('error', function (event) {
    if (event.error) {
      notifyUser();
      event.preventDefault();
    }
  });

  window.addEventListener('unhandledrejection', function (event) {
    notifyUser();
    event.preventDefault();
  });

  return { notifyUser: notifyUser };
}());
