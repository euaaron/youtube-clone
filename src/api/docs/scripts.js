// Handle the "Try it out" form: call /api/youtube?url=... and render the result
// This script is loaded as a module in index.html

(() => {
  const form = document.getElementById('youtube-form');
  const input = document.getElementById('youtube-url');
  const preview = document.querySelector('#try-out code');

  // Graceful no-op if elements are missing
  if (!form || !input || !preview) {
    // Elements not found, silently continue
    return;
  }

  // Make the code block behave like a pre block for pretty JSON
  preview.style.display = 'block';
  preview.style.whiteSpace = 'pre-wrap';
  preview.style.wordBreak = 'break-word';
  preview.setAttribute('role', 'status');

  let inflight = null; // AbortController for the current request

  const setLoading = (isLoading, message = 'Loading…') => {
    preview.setAttribute('aria-busy', String(isLoading));
    if (isLoading) {
      preview.textContent = message;
      disableForm(true);
    } else {
      disableForm(false);
    }
  };

  const disableForm = (disabled) => {
    input.disabled = disabled;
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = disabled;
  };

  const setResult = (data) => {
    try {
      const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
      preview.textContent = text;
    } catch {
      preview.textContent = String(data);
    }
  };

  const setError = (err, status) => {
    const header = status ? `Error (${status})` : 'Error';
    const message = typeof err === 'string' ? err : err?.message || 'Unexpected error';
    setResult(`${header}: ${message}`);
  };

  const buildApiUrl = (value) => {
    const u = new URL('/api/youtube', window.location.origin);
    u.searchParams.set('url', value);
    return u.toString();
  };

  const parseErrorBody = async (res) => {
    const ct = res.headers.get('content-type') || '';
    try {
      if (ct.includes('application/json')) {
        const j = await res.json();
        return j?.message || j?.error || JSON.stringify(j);
      }
      return (await res.text()) || res.statusText;
    } catch {
      return res.statusText || 'Request failed';
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const value = (input.value || '').trim();
    if (!value) {
      setError('Please enter a YouTube URL or ID.');
      input.focus();
      return;
    }

    // Cancel any previous in-flight request
    if (inflight) {
      try {
        inflight.abort();
      } catch {
        // Ignore errors when aborting previous request
      }
    }
    inflight = new AbortController();

    setLoading(true);

    try {
      const res = await fetch(buildApiUrl(value), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: inflight.signal,
      });

      if (!res.ok) {
        const bodyMsg = await parseErrorBody(res);
        setError(bodyMsg, res.status);
        return;
      }

      // Prefer JSON, fallback to text
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await res.json();
        setResult(data);
      } else {
        const text = await res.text();
        setResult(text);
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        // Silently ignore aborted requests
        return;
      }
      setError(err);
    } finally {
      setLoading(false);
    }
  });

  // Optional: allow pressing Enter in the input to trigger submit on some mobile browsers
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      form.requestSubmit();
    }
  });

  // If the docs page itself has ?url=... prefill and auto-submit for convenience
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('url');
    if (q) {
      input.value = q;
      // Slight delay to let layout settle
      setTimeout(() => form.requestSubmit(), 0);
    }
  } catch {
    // Ignore URL parsing errors
  }
})();
