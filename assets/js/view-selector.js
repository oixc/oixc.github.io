export function initViewSelector() {
  const selector = document.getElementById('viewSelector');
  const container = document.getElementById('algContainer');

  selector.addEventListener('change', (event) => {
    container.dataset.view = event.target.value;
  });
}
