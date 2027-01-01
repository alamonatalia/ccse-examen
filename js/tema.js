const temaGuardado = localStorage.getItem('ccse-tema');
document.documentElement.classList.toggle(
  'dark',
  temaGuardado ? temaGuardado === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches
);
