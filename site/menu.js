// Hotbar shortcuts: keys 1 to 7 switch tabs, like item slots in a game. Which slot is active is set by the router in app.js.
{
const slots=[...document.querySelectorAll('.hotbar a')];
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea,[contenteditable]')||document.querySelector('dialog[open]'))return;const a=slots[+e.key-1];if(a&&/^[1-9]$/.test(e.key))location.hash=a.hash});
}
