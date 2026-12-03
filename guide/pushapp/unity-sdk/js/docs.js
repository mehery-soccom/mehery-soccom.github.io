/**
 * PushApp Unity SDK — documentation site (MeherY docs)
 * Markdown is loaded from local content/ (fallback: GitHub raw PushApp-Unity).
 */

const SDK_VERSION = '0.1.0';

const GH = {
  owner: 'mehery-soccom',
  repo: 'PushApp-Unity',
  branch: 'main',
};

function rawMarkdownUrl(repoPath) {
  return `https://raw.githubusercontent.com/${GH.owner}/${GH.repo}/${GH.branch}/${repoPath}`;
}

const PAGES = {
  home: {
    title: 'Overview',
    type: 'home',
  },
  'getting-started': {
    title: 'Quick checklist',
    repoPath: 'README.md',
    localPath: 'content/integration-guide.md',
    start: '## What Your App Must Add',
    end: '# Part 1',
  },
  setup: {
    title: 'Setup',
    repoPath: 'README.md',
    localPath: 'content/integration-guide.md',
    start: '# Part 1',
    end: '# Part 2',
  },
  implementation: {
    title: 'Implementation',
    repoPath: 'README.md',
    localPath: 'content/integration-guide.md',
    start: '# Part 2',
    end: '# Version',
  },
  version: {
    title: 'Version & license',
    repoPath: 'README.md',
    localPath: 'content/integration-guide.md',
    start: '# Version',
  },
};

/** Map markdown link targets → doc routes */
const LINK_MAP = {
  'README.md': 'setup',
  'CHANGELOG.md': 'version',
  'docs/Mehery-Unity-SDK-Technical-Guide.md': 'setup',
};

let currentPage = 'home';

function configureMarked() {
  const renderer = new marked.Renderer();

  renderer.code = function (code, infostring) {
    const lang = (infostring || '').trim().split(/\s+/)[0] || 'text';
    const escaped = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return (
      `<div class="code-block-wrap">` +
      `<span class="code-lang">${lang}</span>` +
      `<button type="button" class="copy-btn" aria-label="Copy code">Copy</button>` +
      `<pre><code class="hljs language-${lang}">${escaped}</code></pre></div>`
    );
  };

  renderer.link = function (href, title, text) {
    const route = resolveDocLink(href);
    if (route) {
      const t = title ? ` title="${title}"` : '';
      return `<a href="#${route}" data-doc-link="${route}"${t}>${text}</a>`;
    }
    if (href && (href.startsWith('http') || href.startsWith('//'))) {
      const t = title ? ` title="${title}"` : '';
      return `<a href="${href}" target="_blank" rel="noopener"${t}>${text}</a>`;
    }
    const t = title ? ` title="${title}"` : '';
    return `<a href="${href || '#'}"${t}>${text}</a>`;
  };

  marked.setOptions({
    renderer,
    gfm: true,
    breaks: false,
    headerIds: true,
    mangle: false,
  });
}

function resolveDocLink(href) {
  if (!href) return null;
  const clean = href.split('#')[0].replace(/^\.\//, '');
  if (LINK_MAP[clean]) return LINK_MAP[clean];
  if (clean.includes('CHANGELOG')) return 'version';
  if (clean.includes('Technical-Guide')) return 'setup';
  return null;
}

function extractSection(markdown, start, end) {
  let content = markdown;
  if (start) {
    const i = markdown.indexOf(start);
    if (i >= 0) content = markdown.slice(i);
  }
  if (end) {
    const j = content.indexOf(end);
    if (j > 0) content = content.slice(0, j);
  }
  return content.trim();
}

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Could not load ${url} (${res.status})`);
  }
  return res.text();
}

async function fetchMarkdown(page) {
  // Prefer local content shipped with this site (PushApp-Unity raw README may 404).
  if (page.localPath) {
    try {
      return await fetchText(page.localPath);
    } catch (localErr) {
      if (page.repoPath) {
        try {
          return await fetchText(rawMarkdownUrl(page.repoPath));
        } catch (_) {
          throw localErr;
        }
      }
      throw localErr;
    }
  }
  if (page.repoPath) {
    return fetchText(rawMarkdownUrl(page.repoPath));
  }
  throw new Error('No markdown source configured for this page');
}

/** Vendor → client.SendEvent examples (embedded in this HTML docs shell). */
const CUSTOM_EVENT_MIGRATE = `
If you already fire events from another SDK, keep the same event names and properties and swap the call to \`client.SendEvent\` — minimal code change.

**Braze**

\`\`\`csharp
// Before
Appboy.AppboyBinding.LogCustomEvent("custom_event_with_properties", new Dictionary<string, object>
{
    { "key1", "value1" },
    { "key2", new[] { "value2", "value3" } },
    { "key3", false },
});

// After
client.SendEvent("custom_event_with_properties", new Dictionary<string, object>
{
    { "key1", "value1" },
    { "key2", new[] { "value2", "value3" } },
    { "key3", false },
});
\`\`\`

**CleverTap**

\`\`\`csharp
// Before
var props = new Dictionary<string, object> { { "Name", "XYZ" }, { "Price", 123 } };
CleverTap.RecordEvent("Product Viewed", props);

// After
var props = new Dictionary<string, object> { { "Name", "XYZ" }, { "Price", 123 } };
client.SendEvent("Product Viewed", props);
\`\`\`

**MoEngage**

\`\`\`csharp
// Before
var properties = new Dictionary<string, object>
{
    { "quantity", 1 },
    { "product", "iPhone" },
    { "currency", "dollar" },
    { "price", 699 },
    { "new_item", true },
    { "models", new[] { "iPhone15", "iPhone14" } },
};
MoEngage.TrackEvent("Purchase", properties);

// After
client.SendEvent("Purchase", new Dictionary<string, object>
{
    { "quantity", 1 },
    { "product", "iPhone" },
    { "currency", "dollar" },
    { "price", 699 },
    { "new_item", true },
    { "models", new[] { "iPhone15", "iPhone14" } },
});
\`\`\`

**WebEngage**

\`\`\`csharp
// Before
WebEngage.Track(eventName, eventData);

// After
client.SendEvent(eventName, eventData);
\`\`\`

**AppsFlyer**

\`\`\`csharp
// Before
AppsFlyer.sendEvent("af_purchase", new Dictionary<string, string>
{
    { "af_revenue", "49.99" },
    { "af_currency", "USD" },
    { "af_content_id", "prod_99" },
});

// After
client.SendEvent("af_purchase", new Dictionary<string, object>
{
    { "af_revenue", 49.99 },
    { "af_currency", "USD" },
    { "af_content_id", "prod_99" },
});
\`\`\`

**Adjust**

\`\`\`csharp
// Before
var adjustEvent = new AdjustEvent("abc123");
Adjust.trackEvent(adjustEvent);
// Map partner/callback params into a Dictionary:

// After
client.SendEvent("purchase_completed", new Dictionary<string, object>
{
    { "revenue", 49.99 },
    { "currency", "USD" },
    { "product_id", "prod_99" },
});
\`\`\`

Optional shared wrapper so existing call sites barely change:

\`\`\`csharp
void Track(string eventName, Dictionary<string, object> eventData = null)
{
    client.SendEvent(eventName, eventData ?? new Dictionary<string, object>());
}
\`\`\`
`.trim();

/** Insert vendor → SendEvent examples directly under Custom events (2.7). */
function withCustomEventMigrate(md) {
  const marker = '## 2.8 In-app messages';
  if (md.includes(marker)) {
    return md.replace(marker, `${CUSTOM_EVENT_MIGRATE}\n\n---\n\n${marker}`);
  }
  return `${md.trim()}\n\n${CUSTOM_EVENT_MIGRATE}`;
}

function renderHome(container) {
  container.innerHTML = `
    <div class="hero">
      <h1>PushApp Unity SDK</h1>
      <p>Push notifications, event tracking, and in-app messages (popup, banner, PiP, roadblock, bottomsheet, tooltip, inline) for Unity games on iOS and Android.</p>
      <div class="hero-dots"><span></span><span></span><span></span></div>
    </div>
    <div class="card-grid">
      <a class="card" href="#getting-started" data-doc-link="getting-started">
        <span class="card-tag">Start here</span>
        <h3>Quick checklist</h3>
        <p>Firebase, package install, registration, and tracking before writing game code.</p>
      </a>
      <a class="card" href="#setup" data-doc-link="setup">
        <span class="card-tag">Part 1</span>
        <h3>Setup</h3>
        <p>Package Manager, Firebase, Android/iOS Player Settings, and plugin platforms.</p>
      </a>
      <a class="card" href="#implementation" data-doc-link="implementation">
        <span class="card-tag">Part 2</span>
        <h3>Implementation</h3>
        <p>MeheryClient, RequestToken, Login, InitPage, SendEvent, and in-app polls.</p>
      </a>
      <a class="card" href="#version" data-doc-link="version">
        <span class="card-tag">Reference</span>
        <h3>Version &amp; license</h3>
        <p>Current package version and MIT license.</p>
      </a>
    </div>
    <h2 style="margin-top:2.5rem;color:var(--navy)">Install</h2>
    <p style="color:var(--text-muted);font-size:0.95rem">Unity → <strong>Window → Package Manager → + → Add package from git URL</strong>:</p>
    <div class="code-block-wrap">
      <span class="code-lang">text</span>
      <button type="button" class="copy-btn">Copy</button>
      <pre><code class="hljs language-text">https://github.com/mehery-soccom/PushApp-Unity.git#v${SDK_VERSION}</code></pre>
    </div>
    <p style="color:var(--text-muted);font-size:0.9rem">
      Package <code>pushapp.uge</code> v${SDK_VERSION}
      · Source on <a href="https://github.com/mehery-soccom/PushApp-Unity" target="_blank" rel="noopener">GitHub</a>
      · Also add <a href="https://firebase.google.com/docs/unity/setup" target="_blank" rel="noopener">Firebase Unity Messaging</a>
    </p>
  `;
  attachCopyButtons(container);
  if (window.hljs) {
    container.querySelectorAll('pre code').forEach((block) => hljs.highlightElement(block));
  }
}

function showLoading(container) {
  container.innerHTML =
    '<div class="loading"><div class="loading-spinner"></div>Loading documentation…</div>';
}

function showError(container, message) {
  container.innerHTML = `
    <div class="error-banner">
      <strong>Could not load docs.</strong> ${message}
      <p style="margin:0.75rem 0 0">
        Content should load from <code>content/integration-guide.md</code> on this site.
        If this persists, hard-refresh or check that the guide file is deployed.
      </p>
    </div>`;
}

async function loadPage(pageId) {
  const page = PAGES[pageId];
  if (!page) {
    navigate('home');
    return;
  }

  currentPage = pageId;
  updateNav();
  document.getElementById('topbar-title').textContent = page.title;

  const container = document.getElementById('doc-content');
  showLoading(container);

  if (page.type === 'home') {
    renderHome(container);
    return;
  }

  try {
    let md = await fetchMarkdown(page);
    if (page.start || page.end) {
      md = extractSection(md, page.start, page.end);
    }
    if (pageId === 'implementation') {
      md = withCustomEventMigrate(md);
    }
    container.innerHTML = `<article class="doc-content">${marked.parse(md)}</article>`;
    attachCopyButtons(container);
    if (window.hljs) {
      container.querySelectorAll('pre code').forEach((block) => hljs.highlightElement(block));
    }
    wireInternalLinks(container);
  } catch (err) {
    showError(container, err.message);
  }
}

function wireInternalLinks(root) {
  root.querySelectorAll('[data-doc-link]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(el.getAttribute('data-doc-link'));
      closeSidebar();
    });
  });
}

function attachCopyButtons(root) {
  root.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pre = btn.closest('.code-block-wrap')?.querySelector('pre');
      if (!pre) return;
      try {
        await navigator.clipboard.writeText(pre.textContent || '');
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Copy';
          btn.classList.remove('copied');
        }, 2000);
      } catch (_) {
        btn.textContent = 'Failed';
      }
    });
  });
}

function updateNav() {
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.page === currentPage);
  });
}

function navigate(pageId) {
  if (location.hash !== `#${pageId}`) {
    history.replaceState(null, '', `#${pageId}`);
  }
  loadPage(pageId);
}

function closeSidebar() {
  document.querySelector('.sidebar')?.classList.remove('open');
}

function initSearch() {
  const input = document.getElementById('doc-search');
  if (!input) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    document.querySelectorAll('.nav-link').forEach((link) => {
      const text = link.textContent.toLowerCase();
      link.style.display = !q || text.includes(q) ? '' : 'none';
    });
  });
}

function initRouting() {
  const hash = location.hash.replace('#', '') || 'home';
  loadPage(PAGES[hash] ? hash : 'home');
  window.addEventListener('hashchange', () => {
    const id = location.hash.replace('#', '') || 'home';
    loadPage(PAGES[id] ? id : 'home');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  configureMarked();
  initSearch();
  initRouting();

  document.querySelectorAll('.nav-link[data-page]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(link.dataset.page);
      closeSidebar();
    });
  });

  document.getElementById('mobile-toggle')?.addEventListener('click', () => {
    document.querySelector('.sidebar')?.classList.toggle('open');
  });

  document.querySelector('.sidebar-brand a')?.addEventListener('click', (e) => {
    e.preventDefault();
    navigate('home');
    closeSidebar();
  });

  wireInternalLinks(document);
});
