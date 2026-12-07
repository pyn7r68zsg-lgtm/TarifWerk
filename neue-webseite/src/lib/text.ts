// Kleine Text-Helfer für die Darstellung. Der Text selbst bleibt unverändert.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Unsichtbare Umbruchstelle (<wbr>) nach „/“, z. B. „Verbraucherstreitbeilegung/Universalschlichtungsstelle“:
 *  So kann eine lange Überschrift am Handy dort umbrechen. Ergebnis als HTML (mit set:html ausgeben). */
export const umbruch = (s: string) => esc(s).replace(/\/(?=\S)/g, '/<wbr>');
