/** Cadeado dos dados que só o mestre vê. Aberto, ele já mostrou a rolagem. Com `titulo`, o leitor de tela o anuncia. */
export const Segredo = ({ aberto = false, titulo }: { aberto?: boolean; titulo?: string }) =>
  <svg viewBox="0 0 24 24" width="14" height="14" focusable="false" {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
    <path d={aberto ? 'M7 11V7a5 5 0 0 1 9.6-2' : 'M7 11V7a5 5 0 0 1 10 0V11'} fill="none" stroke="currentColor" strokeWidth="3.2" />
    <path d="M4 10H20L22 12V21L20 23H4L2 21V12ZM10.4 14V19.5H13.6V14Z" fill="currentColor" fillRule="evenodd" />
  </svg>
