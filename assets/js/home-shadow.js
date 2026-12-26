/* Accueil : déplace le contenu de #hp dans un shadow DOM (isolation des styles). Le contenu reste du HTML normal
   dans la source, donc lisible par les moteurs de recherche et les robots IA qui ignorent <template>. */
(()=>{const h=document.getElementById('hp');if(!h||h.shadowRoot)return;h.attachShadow({mode:'open'}).append(...h.childNodes)})();
