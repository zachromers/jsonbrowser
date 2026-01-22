(function() {
  'use strict';

  function isJsonFile() {
    const url = window.location.href.toLowerCase();
    if (url.endsWith('.json')) {
      return true;
    }

    const body = document.body;
    const pre = body.querySelector('pre');
    const textContent = pre ? pre.textContent : body.textContent;

    if (!textContent || textContent.trim().length === 0) {
      return false;
    }

    try {
      JSON.parse(textContent.trim());
      return true;
    } catch (e) {
      return false;
    }
  }

  function getJsonContent() {
    const body = document.body;
    const pre = body.querySelector('pre');
    const textContent = pre ? pre.textContent : body.textContent;

    try {
      return JSON.parse(textContent.trim());
    } catch (e) {
      return null;
    }
  }

  function getValueType(value) {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    return typeof value;
  }

  function getPreview(value, type) {
    switch (type) {
      case 'object':
        const objKeys = Object.keys(value);
        return `{${objKeys.length} ${objKeys.length === 1 ? 'key' : 'keys'}}`;
      case 'array':
        return `[${value.length} ${value.length === 1 ? 'item' : 'items'}]`;
      case 'string':
        return `"${value.length > 50 ? value.substring(0, 50) + '...' : value}"`;
      case 'number':
      case 'boolean':
        return String(value);
      case 'null':
        return 'null';
      default:
        return String(value);
    }
  }

  function createTreeNode(key, value, isRoot = false) {
    const type = getValueType(value);
    const isExpandable = type === 'object' || type === 'array';

    const container = document.createElement('div');
    container.className = 'json-tree-node';

    const row = document.createElement('div');
    row.className = 'json-tree-row';

    if (isExpandable) {
      const toggle = document.createElement('span');
      toggle.className = 'json-tree-toggle collapsed';
      toggle.textContent = '\u25B6';
      toggle.addEventListener('click', function(e) {
        e.stopPropagation();
        const isCollapsed = toggle.classList.contains('collapsed');
        toggle.classList.toggle('collapsed');
        toggle.classList.toggle('expanded');
        toggle.textContent = isCollapsed ? '\u25BC' : '\u25B6';
        childrenContainer.style.display = isCollapsed ? 'block' : 'none';
      });
      row.appendChild(toggle);
    } else {
      const spacer = document.createElement('span');
      spacer.className = 'json-tree-spacer';
      row.appendChild(spacer);
    }

    if (key !== null && !isRoot) {
      const keySpan = document.createElement('span');
      keySpan.className = 'json-tree-key';
      keySpan.textContent = typeof key === 'number' ? `[${key}]` : `"${key}"`;
      row.appendChild(keySpan);

      const colon = document.createElement('span');
      colon.className = 'json-tree-colon';
      colon.textContent = ': ';
      row.appendChild(colon);
    }

    const valueSpan = document.createElement('span');
    valueSpan.className = `json-tree-value json-tree-${type}`;

    if (isExpandable) {
      valueSpan.textContent = getPreview(value, type);
      valueSpan.classList.add('json-tree-preview');
    } else {
      valueSpan.textContent = getPreview(value, type);
    }
    row.appendChild(valueSpan);

    container.appendChild(row);

    if (isExpandable) {
      const childrenContainer = document.createElement('div');
      childrenContainer.className = 'json-tree-children';
      childrenContainer.style.display = 'none';

      if (type === 'array') {
        value.forEach((item, index) => {
          childrenContainer.appendChild(createTreeNode(index, item));
        });
      } else {
        Object.keys(value).forEach(objKey => {
          childrenContainer.appendChild(createTreeNode(objKey, value[objKey]));
        });
      }

      container.appendChild(childrenContainer);
    }

    return container;
  }

  function renderJsonTree(json) {
    document.body.innerHTML = '';
    document.body.className = 'json-browser-body';

    const header = document.createElement('div');
    header.className = 'json-browser-header';

    const title = document.createElement('h1');
    title.textContent = 'JSON Browser';
    header.appendChild(title);

    const controls = document.createElement('div');
    controls.className = 'json-browser-controls';

    const expandAllBtn = document.createElement('button');
    expandAllBtn.textContent = 'Expand All';
    expandAllBtn.addEventListener('click', function() {
      document.querySelectorAll('.json-tree-toggle.collapsed').forEach(toggle => {
        toggle.click();
      });
    });
    controls.appendChild(expandAllBtn);

    const collapseAllBtn = document.createElement('button');
    collapseAllBtn.textContent = 'Collapse All';
    collapseAllBtn.addEventListener('click', function() {
      document.querySelectorAll('.json-tree-toggle.expanded').forEach(toggle => {
        toggle.click();
      });
    });
    controls.appendChild(collapseAllBtn);

    const copyBtn = document.createElement('button');
    copyBtn.textContent = 'Copy JSON';
    copyBtn.addEventListener('click', function() {
      navigator.clipboard.writeText(JSON.stringify(json, null, 2)).then(() => {
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = originalText;
        }, 1500);
      });
    });
    controls.appendChild(copyBtn);

    header.appendChild(controls);
    document.body.appendChild(header);

    const treeContainer = document.createElement('div');
    treeContainer.className = 'json-tree-container';
    treeContainer.appendChild(createTreeNode(null, json, true));
    document.body.appendChild(treeContainer);
  }

  function init() {
    if (!window.location.protocol.startsWith('file')) {
      return;
    }

    if (!isJsonFile()) {
      return;
    }

    const json = getJsonContent();
    if (json !== null) {
      renderJsonTree(json);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
