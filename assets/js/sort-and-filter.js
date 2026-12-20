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
  const searchInput = document.getElementById('algSearch');
  const resultCount = document.getElementById('resultCount');
  const clearBtn = document.getElementById('clearFiltersBtn');
  const items = Array.from(container.children);
  const sortButtons = document.querySelectorAll('.sort-btn[data-sort-key]');
  const filterGroups = document.querySelectorAll('.filter-group');
  const sortState = {
    sortKey: SORT_KEYS.DEFAULT,
    ascending: true
  };
  const storageKeys = {
    sort: `${window.location.pathname}_sort_state`,
    filter: `${window.location.pathname}_filter_state`
  };
  const countSpans = new Map();
  const countTotals = new Map();

  function getCheckedValues(group) {
    return Array.from(group.querySelectorAll('input:checked')).map((checkbox) => checkbox.value);
  }

  function restoreState() {
    const savedSort = sessionStorage.getItem(storageKeys.sort);
    if (savedSort) Object.assign(sortState, JSON.parse(savedSort));
  }

  function saveState() {
    sessionStorage.setItem(storageKeys.sort, JSON.stringify(sortState));
    const filterState = Array.from(filterGroups).map((group) => ({
      key: group.dataset.filterKey,
      checked: getCheckedValues(group)
    }));
    sessionStorage.setItem(storageKeys.filter, JSON.stringify(filterState));
  }

  function getValueCounts(key) {
    const counts = new Map();
    items.forEach((item) => {
      const value = item.dataset[key] || '';
      counts.set(value, (counts.get(value) || 0) + 1);
    });
    return new Map([...counts].sort(([a], [b]) => collator.compare(a, b)));
  }

  function buildFilters() {
    const savedFilters = JSON.parse(sessionStorage.getItem(storageKeys.filter) || '[]');

    filterGroups.forEach((group) => {
      const key = group.dataset.filterKey;
      const counts = getValueCounts(key);
      const savedValues = savedFilters.find((filter) => filter.key === key)?.checked;
      const spans = new Map();
      countSpans.set(group, spans);
      countTotals.set(group, counts);

      counts.forEach((total, value) => {
        const isChecked = savedValues ? savedValues.includes(value) : true;
        const label = document.createElement('label');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = value;
        checkbox.checked = isChecked;
        const count = document.createElement('span');
        count.className = 'filter-count';
        count.textContent = `(0 of ${total})`;
        spans.set(value, count);
        label.append(checkbox, document.createTextNode(` ${value} `), count);
        group.append(label);
      });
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

  function matchesSearch(item, query) {
    if (!query) return true;
    const text = `${item.dataset.name || ''} ${item.dataset.alg || ''}`.toLowerCase();
    return text.includes(query);
  }

  function matchesFilters(item, groups) {
    return groups.every((group) => {
      const key = group.dataset.filterKey;
      return getCheckedValues(group).includes(item.dataset[key] || '');
    });
  }

  function updateFilterCounts(query) {
    const groups = Array.from(filterGroups);

    groups.forEach((group) => {
      const key = group.dataset.filterKey;
      const others = groups.filter((other) => other !== group);
      const spans = countSpans.get(group);
      const totals = countTotals.get(group);
      const byValue = new Map();

      items.forEach((item) => {
        if (!matchesSearch(item, query) || !matchesFilters(item, others)) return;
        const value = item.dataset[key] || '';
        byValue.set(value, (byValue.get(value) || 0) + 1);
      });

      spans.forEach((span, value) => {
        span.textContent = `(${byValue.get(value) || 0} of ${totals.get(value) || 0})`;
      });
    });
  }

  function syncVisibility() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    let visible = 0;

    items.forEach((item) => {
      const show = matchesSearch(item, query) && matchesFilters(item, Array.from(filterGroups));
      item.hidden = !show;
      if (show) visible += 1;
    });

    if (resultCount) resultCount.textContent = `Showing ${visible} of ${items.length}`;
    updateFilterCounts(query);
  }

  function toggleGroupCheckboxes(group, shouldCheck) {
    group.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
      checkbox.checked = shouldCheck;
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
        toggleGroupCheckboxes(group, action === 'all');
        syncVisibility();
        saveState();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        syncVisibility();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        filterGroups.forEach((group) => toggleGroupCheckboxes(group, true));
        if (searchInput) searchInput.value = '';
        syncVisibility();
        saveState();
      });
    }
  }

  restoreState();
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
