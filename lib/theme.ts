/** The browser's address bar colour in each theme. Matches --bg in globals.css. */
export const BAR = { dark: '#0b0c0e', light: '#dcdedd' }

/** Runs before the page is painted, so someone who chose light never sees a dark flash. */
export const REMEMBER = `try{if(localStorage.getItem('theme')==='light'){document.documentElement.dataset.theme='light';document.querySelector('meta[name=theme-color]')?.setAttribute('content','${BAR.light}')}}catch{}`
