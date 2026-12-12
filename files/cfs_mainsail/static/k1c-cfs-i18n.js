(function(){
  if (window.__k1cI18n) return;
  const D = {
    en: {sm_connected:"Spoolman connected",sm_offline:"Spoolman offline",sm_buf:"Usage buffered locally",sm_inbuf:"{mm} mm buffered",sm_sync:"Syncing {mm} mm buffer...",sm_slots:"Slots ↔ Spools ↗",sm_check:"Check ↗",map_title:"Map Filaments & Start Print",map_select_hint:"Please select the CFS slot matching each filament:",map_warn_unassigned:"Unassigned filaments remaining – printing disabled.",map_empty:"-- Empty --",map_auto_main:"Always open before starting a print",map_auto_sub:"When unchecked, opens only if matching filament is missing in CFS-C",map_cancel:"Cancel",map_apply:"Apply & Print",map_reading:"Reading G-Code..."},
    de: {sm_connected:"Spoolman verbunden",sm_offline:"Spoolman offline",sm_buf:"Verbrauch wird lokal gepuffert",sm_inbuf:"{mm} mm im Puffer",sm_sync:"Synchronisiere {mm} mm Puffer...",sm_slots:"Slots ↔ Spulen ↗",sm_check:"Prüfen ↗",map_title:"Filamente zuordnen & Druck starten",map_select_hint:"Bitte wählen Sie den CFS-Slot aus, der dem jeweiligen Filament entspricht:",map_warn_unassigned:"Es gibt Filamente ohne Zuordnung – Drucken nicht möglich.",map_empty:"-- Leer --",map_auto_main:"Immer vor dem Druckstart öffnen",map_auto_sub:"Ohne Haken öffnet sich der Dialog nur, wenn passendes Filament im CFS-C fehlt",map_cancel:"Abbrechen",map_apply:"Übernehmen & Drucken",map_reading:"Lese G-Code..."},
    fr: {sm_connected:"Spoolman connecté",sm_offline:"Spoolman hors ligne",sm_buf:"Consommation en tampon",sm_inbuf:"{mm} mm en tampon",sm_sync:"Synchronisation {mm} mm...",sm_slots:"Slots ↔ Bobines ↗",sm_check:"Vérifier ↗",map_title:"Associer les filaments et démarrer l'impression",map_select_hint:"Veuillez sélectionner l'emplacement CFS correspondant à chaque filament :",map_warn_unassigned:"Filaments non attribués – impression impossible.",map_empty:"-- Vide --",map_auto_main:"Toujours ouvrir avant de démarrer l'impression",map_auto_sub:"Si décoché, s'ouvre uniquement si un filament manque dans le CFS-C",map_cancel:"Annuler",map_apply:"Appliquer et imprimer",map_reading:"Lecture du G-Code..."},
    es: {sm_connected:"Spoolman conectado",sm_offline:"Spoolman sin conexión",sm_buf:"Consumo en búfer",sm_inbuf:"{mm} mm en búfer",sm_sync:"Sincronizando {mm} mm...",sm_slots:"Ranuras ↔ Bobinas ↗",sm_check:"Revisar ↗",map_title:"Asignar filamentos e iniciar impresión",map_select_hint:"Seleccione la ranura CFS correspondiente a cada filamento:",map_warn_unassigned:"Hay filamentos sin asignar – no se puede imprimir.",map_empty:"-- Vacío --",map_auto_main:"Abrir siempre antes de iniciar una impresión",map_auto_sub:"Si está desmarcado, solo se abre si falta el filamento en el CFS-C",map_cancel:"Cancelar",map_apply:"Aplicar e imprimir",map_reading:"Leyendo G-Code..."},
    it: {sm_connected:"Spoolman connesso",sm_offline:"Spoolman offline",sm_buf:"Consumo in buffer",sm_inbuf:"{mm} mm nel buffer",sm_sync:"Sincronizzazione {mm} mm...",sm_slots:"Slot ↔ Bobine ↗",sm_check:"Verifica ↗",map_title:"Assegna filamenti e avvia stampa",map_select_hint:"Seleziona lo slot CFS corrispondente a ciascun filamento:",map_warn_unassigned:"Filamenti non assegnati – stampa disabilitata.",map_empty:"-- Vuoto --",map_auto_main:"Apri sempre prima di avviare una stampa",map_auto_sub:"Se deselezionato, si apre solo se manca il filamento nel CFS-C",map_cancel:"Annulla",map_apply:"Applica e stampa",map_reading:"Lettura G-Code..."},
    nl: {sm_connected:"Spoolman verbonden",sm_offline:"Spoolman offline",sm_buf:"Verbruik gebufferd",sm_inbuf:"{mm} mm in buffer",sm_sync:"Synchroniseren {mm} mm...",sm_slots:"Slots ↔ Spoelen ↗",sm_check:"Controleren ↗",map_title:"Filamenten toewijzen & print starten",map_select_hint:"Selecteer het CFS-slot dat overeenkomt met elk filament:",map_warn_unassigned:"Niet-toegewezen filamenten – printen uitgeschakeld.",map_empty:"-- Leeg --",map_auto_main:"Altijd openen voor het starten van een print",map_auto_sub:"Indien uitgevinkt, opent alleen als passend filament ontbreekt in CFS-C",map_cancel:"Annuleren",map_apply:"Toepassen & printen",map_reading:"G-Code lezen..."}
  };
  let cur = "en";
  const norm = r => { const b = String(r||"").trim().toLowerCase().split(/[-_]/)[0]; return D[b] ? b : ""; };
  const det = () => {
    try {
      const bTxt = (document.body && document.body.innerText) || ""; if (bTxt.indexOf("KONSOLE") !== -1 || bTxt.indexOf("MASCHINE") !== -1) return "de"; const h = norm(document.documentElement && document.documentElement.lang); if (h) return h;
      for (let i=0;i<localStorage.length;i++){const k=localStorage.key(i)||"";if(/locale|lang/i.test(k)){const v=localStorage.getItem(k)||"",m=v.match(/"locale"\s*:\s*"([a-zA-Z_-]+)"/)||v.match(/^"?([a-zA-Z_-]{2,5})"?$/),n=norm(m?m[1]:v);if(n)return n;}}
      const nv = norm(navigator.language||navigator.userLanguage); if (nv) return nv;
    } catch(e){}
    return "en";
  };
  async function sync(){
    for (const u of ["/server/database/item?namespace=mainsail&key=general","/server/database/item?namespace=fluidd&key=config"]){
      try{const r=await fetch(u);if(r.ok){const j=await r.json(),v=j&&j.result&&j.result.value,n=norm(v&&(v.language||v.locale||(v.uiSettings&&v.uiSettings.general&&v.uiSettings.general.locale)));if(n){cur=n;return;}}}catch(e){}
    }
    cur = det();
  }
  cur = det(); sync(); setInterval(sync, 4000);
  window.__k1cI18n = { t: k => (D[cur]&&D[cur][k]!==undefined)?D[cur][k]:(D.en[k]||k), lang: () => cur };
})();
(function(){
  if (!window.__k1cI18n) return;
  var CF = {
    en:{cf_ph:"🔍 Filter console...",cf_warn:"⚠️ Only !!",cf_hid:"hidden",cf_title:"Console Hide Filters",cf_act:"Filter active",cf_pin:"Show in bar",cf_add:"Add",cf_reset:"Reset",cf_cfs_swap:"CFS Toolchange",cf_heat_fan:"Heating / Fan",cf_move_cfg:"Homing / Move"},
    de:{cf_ph:"🔍 Konsole filtern...",cf_warn:"⚠️ Nur !!",cf_hid:"ausgeblendet",cf_title:"Konsolen-Filter (Ausblenden)",cf_act:"Filter aktiv (ausblenden)",cf_pin:"In Leiste anzeigen",cf_add:"Hinzufügen",cf_reset:"Standard",cf_cfs_swap:"CFS-Wechsel",cf_heat_fan:"Heizen / Lüfter",cf_move_cfg:"Homing / Bewegung"},
    fr:{cf_ph:"🔍 Filtrer la console...",cf_warn:"⚠️ Erreurs",cf_hid:"masquées",cf_title:"Filtres de console",cf_pin:"Afficher dans la barre",cf_add:"Ajouter",cf_reset:"Réinitialiser",cf_cfs_swap:"Changement CFS",cf_heat_fan:"Chauffe / Ventil.",cf_move_cfg:"Homing / Mouv."},
    es:{cf_ph:"🔍 Filtrar consola...",cf_warn:"⚠️ Solo !!",cf_hid:"ocultas",cf_title:"Filtros de consola",cf_pin:"Mostrar en barra",cf_add:"Añadir",cf_reset:"Restablecer",cf_cfs_swap:"Cambio CFS",cf_heat_fan:"Calent. / Vent.",cf_move_cfg:"Homing / Mov."},
    it:{cf_ph:"🔍 Filtra console...",cf_warn:"⚠️ Solo !!",cf_hid:"nascoste",cf_title:"Filtri console",cf_pin:"Mostra nella barra",cf_add:"Aggiungi",cf_reset:"Ripristina",cf_cfs_swap:"Cambio CFS",cf_heat_fan:"Risc. / Ventola",cf_move_cfg:"Homing / Mov."},
    nl:{cf_ph:"🔍 Console filteren...",cf_warn:"⚠️ Alleen !!",cf_hid:"verborgen",cf_title:"Consolefilters",cf_pin:"Toon in balk",cf_add:"Toevoegen",cf_reset:"Standaard",cf_cfs_swap:"CFS-wissel",cf_heat_fan:"Verw. / Ventilator",cf_move_cfg:"Homing / Bew."},
    pl:{cf_ph:"🔍 Filtruj konsolę...",cf_warn:"⚠️ Tylko !!",cf_hid:"ukrytych",cf_title:"Filtry konsoli",cf_pin:"Pokaż na pasku",cf_add:"Dodaj",cf_reset:"Domyślne",cf_cfs_swap:"Zmiana CFS"},
    pt:{cf_ph:"🔍 Filtrar console...",cf_warn:"⚠️ Apenas !!",cf_hid:"ocultas",cf_title:"Filtros do console",cf_pin:"Mostrar na barra",cf_add:"Adicionar",cf_reset:"Redefinir",cf_cfs_swap:"Troca CFS"},
    ru:{cf_ph:"🔍 Фильтр консоли...",cf_warn:"⚠️ Ошибки",cf_hid:"скрыто",cf_title:"Фильтры консоли",cf_pin:"На панели",cf_add:"Добавить",cf_reset:"Сброс",cf_cfs_swap:"Смена CFS"},
    zh:{cf_ph:"🔍 过滤控制台...",cf_warn:"⚠️ 仅警告",cf_hid:"已隐藏",cf_title:"控制台过滤器",cf_pin:"显示在栏中",cf_add:"添加",cf_reset:"重置",cf_cfs_swap:"CFS 换料"},
    ja:{cf_ph:"🔍 コンソール検索...",cf_warn:"⚠️ 警告のみ",cf_hid:"件非表示",cf_title:"コンソールフィルター",cf_pin:"バーに表示",cf_add:"追加",cf_reset:"リセット",cf_cfs_swap:"CFS 切替"},
    ko:{cf_ph:"🔍 콘솔 필터링...",cf_warn:"⚠️ 경고만",cf_hid:"개 숨김",cf_title:"콘솔 필터",cf_pin:"표시줄에 고정", add:"추가",cf_reset:"초기화",cf_cfs_swap:"CFS 교체"},
    cs:{cf_ph:"🔍 Filtrovat konzoli...",cf_warn:"⚠️ Jen !!",cf_hid:"skryto",cf_title:"Filtry konzole",cf_pin:"Zobrazit v liště",cf_add:"Přidat",cf_reset:"Výchozí"},
    da:{cf_ph:"🔍 Filtrer konsol...",cf_warn:"⚠️ Kun !!",cf_hid:"skjult",cf_title:"Konsolfiltre",cf_pin:"Vis i bjælke",cf_add:"Tilføj",cf_reset:"Nulstil"},
    hu:{cf_ph:"🔍 Konzol szűrése...",cf_warn:"⚠️ Csak !!",cf_hid:"rejtve",cf_title:"Konzol szűrők",cf_pin:"Megjelenítés",cf_add:"Hozzáadás",cf_reset:"Alapért."},
    nb:{cf_ph:"🔍 Filtrer konsoll...",cf_warn:"⚠️ Kun !!",cf_hid:"skjult",cf_title:"Konsollfiltre",cf_pin:"Vis i linje",cf_add:"Legg til",cf_reset:"Tilbakestill"},
    sv:{cf_ph:"🔍 Filtrera konsol...",cf_warn:"⚠️ Endast !!",cf_hid:"dolda",cf_title:"Konsolfilter",cf_pin:"Visa i fält",cf_add:"Lägg till",cf_reset:"Återställ"},
    tr:{cf_ph:"🔍 Konsolu filtrele...",cf_warn:"⚠️ Sadece !!",cf_hid:"gizlendi",cf_title:"Konsol Filtreleri",cf_pin:"Çubukta göster",cf_add:"Ekle",cf_reset:"Sıfırla"},
    uk:{cf_ph:"🔍 Фільтр консолі...",cf_warn:"⚠️ Лише !!",cf_hid:"приховано",cf_title:"Фільтри консолі",cf_pin:"На панелі",cf_add:"Додати",cf_reset:"Скинути"},
    ar:{cf_ph:"🔍 تصفية وحدة التحكم...",cf_warn:"⚠️ تحذيرات",cf_hid:"مخفي",cf_title:"مرشحات وحدة التحكم",cf_pin:"إظهار في الشريط",cf_add:"إضافة",cf_reset:"إعادة ضبط"}
  };
  var origT = window.__k1cI18n.t;
  window.__k1cI18n.t = function(k) {
    var l = (window.__k1cI18n.lang && window.__k1cI18n.lang()) || "en"; if (l === "en" && document.body && /KONSOLE|MASCHINE/.test(document.body.innerText || "")) l = "de";
    if (CF[l] && CF[l][k] !== undefined) return CF[l][k];
    if (CF.en[k] !== undefined) return CF.en[k];
    return origT(k);
  };
})();
