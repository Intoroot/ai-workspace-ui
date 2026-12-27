// Applies the saved theme before first paint, so the page never flashes.
try {
  var saved = JSON.parse(localStorage.getItem('intoroot:settings') || '{}').theme || 'dark'
  var light = saved === 'light' || (saved === 'system' && matchMedia('(prefers-color-scheme: light)').matches)
  document.documentElement.dataset.theme = light ? 'light' : 'dark'
} catch (e) {}
