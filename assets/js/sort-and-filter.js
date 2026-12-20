import { initTwistyReset } from './twisty-reset.js';
import { initViewSelector } from './view-selector.js';

const SORT_KEYS = {
  RANDOM: 'random',
  DEFAULT: 'alg'
};

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'base'
});

function initSortAndFilter() {
  const container = document.getElementById('algContainer');
  const items = Array.from(container.children);
  const sortButtons = document.querySelectorAll('.sort-btn');
  const filterGroups = document.querySelectorAll('.filter-group');
  const sortState = {
    sortKey: SORT_KEYS.DEFAULT,
    ascending: true
  };
  const storageKeys = {
    sort: `${window.location.pathname}_sort_state`,
    filter: `${window.location.pathname}_filter_state`
  };

  function getCheckedValues(group) {
    return Array.from(group.querySelectorAll('input:checked')).map((checkbox) => checkbox.value);
  }

  function restoreSortState() {
    const savedSort = sessionStorage.getItem(storageKeys.sort);
    if (savedSort) {
      Object.assign(sortState, JSON.parse(savedSort));
    }
  }

  function saveState() {
    sessionStorage.setItem(storageKeys.sort, JSON.stringify(sortState));

    const filterState = Array.from(filterGroups).map((group) => ({
      key: group.dataset.filterKey,
      checked: getCheckedValues(group)
    }));
    sessionStorage.setItem(storageKeys.filter, JSON.stringify(filterState));
  }

  function buildFilters() {
    const savedFilters = JSON.parse(sessionStorage.getItem(storageKeys.filter) || '[]');

    filterGroups.forEach((group) => {
      const key = group.dataset.filterKey;
      const values = [...new Set(items.map((item) => item.dataset[key]))].sort();
      const savedValues = savedFilters.find((filter) => filter.key === key)?.checked;

      group.insertAdjacentHTML(
        'beforeend',
        values
          .map((value) => {
            const isChecked = savedValues ? savedValues.includes(value) : true;
            return `
    <label>
      <input type="checkbox" value="${value}" ${isChecked ? 'checked' : ''}>
      ${value}
    </label>
  `;
          })
          .join('')
      );
    });
  }

  function updateSortIcons(activeButton) {
    sortButtons.forEach((button) => delete button.dataset.dir);

    if (sortState.sortKey !== SORT_KEYS.RANDOM) {
      activeButton.dataset.dir = sortState.ascending ? 'asc' : 'desc';
    }
  }

  function sortItems() {
    if (sortState.sortKey === SORT_KEYS.RANDOM) {
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
    } else {
      items.sort((a, b) => {
        const valueA = a.dataset[sortState.sortKey] || '';
        const valueB = b.dataset[sortState.sortKey] || '';
        return sortState.ascending
          ? collator.compare(valueA, valueB)
          : collator.compare(valueB, valueA);
      });
    }

    items.forEach((item, index) => {
      item.style.order = index;
    });
  }

  function syncVisibility() {
    items.forEach((item) => {
      const matches = Array.from(filterGroups).every((group) => {
        const key = group.dataset.filterKey;
        return getCheckedValues(group).includes(item.dataset[key]);
      });
      item.hidden = !matches;
    });
  }

  function bindEvents() {
    sortButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const newKey = button.dataset.sortKey;
        if (sortState.sortKey === newKey) {
          sortState.ascending = !sortState.ascending;
        } else {
          sortState.sortKey = newKey;
          sortState.ascending = true;
        }

        updateSortIcons(button);
        sortItems();
        syncVisibility();
        saveState();
      });
    });

    filterGroups.forEach((group) => {
      group.addEventListener('change', () => {
        syncVisibility();
        saveState();
      });

      group.addEventListener('click', (event) => {
        const action = event.target.dataset.selectAction;
        if (!action) return;

        group.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
          checkbox.checked = action === 'all';
        });
        syncVisibility();
        saveState();
      });
    });
  }

  restoreSortState();
  buildFilters();
  bindEvents();
  sortItems();
  syncVisibility();

  const activeButton = Array.from(sortButtons).find(
    (button) => button.dataset.sortKey === sortState.sortKey
  );
  if (activeButton) updateSortIcons(activeButton);
}

initTwistyReset();
initViewSelector();
initSortAndFilter();
