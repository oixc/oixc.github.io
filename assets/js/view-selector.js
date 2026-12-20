export function initViewSelector() {
  const selector = document.getElementById('viewSelector');
  const container = document.getElementById('algContainer');
  if (!selector || !container) return;

  const storageKey = `${window.location.pathname}_view_state`;
  const savedView = sessionStorage.getItem(storageKey);
  if (savedView) {
    selector.value = savedView;
    container.dataset.view = savedView;
  }

  selector.addEventListener('change', (event) => {
    container.dataset.view = event.target.value;
    sessionStorage.setItem(storageKey, selector.value);
  });
}
