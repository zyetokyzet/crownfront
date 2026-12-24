export const DEFAULT_APPEARANCE=Object.freeze({
  skin:'#f0c3a9',color1:'#142c60',color2:'#f3e9d4',color3:'#e0b45d'
});
export const ENEMY_APPEARANCE=Object.freeze({
  skin:'#e8b995',color1:'#792943',color2:'#eadbc5',color3:'#d3a351'
});
export const COLOR_FIELDS=[
  ['skin','Skin','Complexion'],
  ['color1','Color 1','Royal fabric and blue accents'],
  ['color2','Color 2','Pale fabric, fur and hair'],
  ['color3','Color 3','Gold trim and metalwork']
];
export function validHex(value){
  return typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
}
export function normalizeAppearance(value){
  return Object.fromEntries(Object.entries(DEFAULT_APPEARANCE).map(([key,fallback])=>
    [key,validHex(value?.[key])?value[key].toLowerCase():fallback]));
}
