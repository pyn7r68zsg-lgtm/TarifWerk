/* TarifWerk Service Worker – automatisch erzeugt (scripts/build-sw.mjs) */
const VERSION = "tw-b417dbddc191";
const BASE = "/TarifWerk/";
const PRECACHE = ["/TarifWerk/","/TarifWerk/404.html","/TarifWerk/_astro/Assistent.astro_astro_type_script_index_0_lang.LnW9I_il.js","/TarifWerk/_astro/Base.BC728NKv.css","/TarifWerk/_astro/Base.astro_astro_type_script_index_0_lang.DSOFp6XT.js","/TarifWerk/_astro/LeadWizard.astro_astro_type_script_index_0_lang.ChpT4zlP.js","/TarifWerk/_astro/ShaderBg.astro_astro_type_script_index_0_lang.ezpcz3T8.js","/TarifWerk/_astro/amin.CzS65JMp_15OKMs.webp","/TarifWerk/_astro/amin.CzS65JMp_Z165Xtg.webp","/TarifWerk/_astro/amin.CzS65JMp_Z1PHJuE.webp","/TarifWerk/_astro/amin.CzS65JMp_Z2fU0WD.webp","/TarifWerk/_astro/amin.CzS65JMp_Z2tLi1f.webp","/TarifWerk/_astro/amin.CzS65JMp_Zdpw4s.webp","/TarifWerk/_astro/amin.CzS65JMp_ZhUHtB.webp","/TarifWerk/_astro/amin.CzS65JMp_gg3St.webp","/TarifWerk/_astro/amin.CzS65JMp_ou6vX.webp","/TarifWerk/_astro/anna.DTUUTHYP_1FaYxt.webp","/TarifWerk/_astro/anna.DTUUTHYP_1HmVd.webp","/TarifWerk/_astro/anna.DTUUTHYP_2ovEOh.webp","/TarifWerk/_astro/anna.DTUUTHYP_Z1Tq4ge.webp","/TarifWerk/_astro/anna.DTUUTHYP_Z1d5oYJ.webp","/TarifWerk/_astro/anna.DTUUTHYP_Z25gqrU.webp","/TarifWerk/_astro/anna.DTUUTHYP_ZrXd1I.webp","/TarifWerk/_astro/anna.DTUUTHYP_ZwtoqR.webp","/TarifWerk/_astro/anna.DTUUTHYP_huF0u.webp","/TarifWerk/_astro/bandbreite.astro_astro_type_script_index_0_lang.DcBehiCW.js","/TarifWerk/_astro/calc.B1hHrg8-.js","/TarifWerk/_astro/cherif-khalifa.5bl537VN_1QfX53.webp","/TarifWerk/_astro/cherif-khalifa.5bl537VN_Z1t8ISx.webp","/TarifWerk/_astro/cherif-khalifa.5bl537VN_ZI0xRn.webp","/TarifWerk/_astro/cherif-khalifa.5bl537VN_Zt1lAU.webp","/TarifWerk/_astro/denis-resner.BiqkaNI2_1Q1zvt.webp","/TarifWerk/_astro/denis-resner.BiqkaNI2_1oiOzz.webp","/TarifWerk/_astro/denis-resner.BiqkaNI2_1tt1jw.webp","/TarifWerk/_astro/denis-resner.BiqkaNI2_OlIyW.webp","/TarifWerk/_astro/denis-resner.BiqkaNI2_Z1DeBJR.webp","/TarifWerk/_astro/denis-resner.BiqkaNI2_Z1FyShy.webp","/TarifWerk/_astro/denis-resner.BiqkaNI2_Z1LNdu7.webp","/TarifWerk/_astro/denis-resner.BiqkaNI2_Z1pfEia.webp","/TarifWerk/_astro/denis-resner.BiqkaNI2_vL4El.webp","/TarifWerk/_astro/diamant.2893suuZ_ZRw5sS.webp","/TarifWerk/_astro/diamant.2893suuZ_ZXlHaU.webp","/TarifWerk/_astro/edelmetalle.zgVB_Tmh_1YSGnJ.webp","/TarifWerk/_astro/edelmetalle.zgVB_Tmh_2agvdc.webp","/TarifWerk/_astro/edelmetalle.zgVB_Tmh_2hiQSS.webp","/TarifWerk/_astro/edelmetalle.zgVB_Tmh_2rqkmC.webp","/TarifWerk/_astro/edelmetalle.zgVB_Tmh_2u71aH.webp","/TarifWerk/_astro/edelmetalle.zgVB_Tmh_Z21nvD.webp","/TarifWerk/_astro/edelmetalle.zgVB_Tmh_Zjqy1M.webp","/TarifWerk/_astro/energie.Dzir5NW3_1GovRb.webp","/TarifWerk/_astro/energie.Dzir5NW3_1c5bPM.webp","/TarifWerk/_astro/energie.Dzir5NW3_1kIKQ1.webp","/TarifWerk/_astro/energie.Dzir5NW3_2jMVC1.webp","/TarifWerk/_astro/energie.Dzir5NW3_Z18u2dH.webp","/TarifWerk/_astro/energie.Dzir5NW3_Z1TjnVb.webp","/TarifWerk/_astro/energie.Dzir5NW3_Z86Vmu.webp","/TarifWerk/_astro/energie.Dzir5NW3_ZDmm7m.webp","/TarifWerk/_astro/energie.Dzir5NW3_ZYHNkR.webp","/TarifWerk/_astro/energie.Dzir5NW3_ZmpPEs.webp","/TarifWerk/_astro/energie.Dzir5NW3_Zrm9La.webp","/TarifWerk/_astro/energie.Dzir5NW3_ZuJjpH.webp","/TarifWerk/_astro/energie.Dzir5NW3_ZwoeW5.webp","/TarifWerk/_astro/energie.Dzir5NW3_tDWAh.webp","/TarifWerk/_astro/haus.CDiH8WaE_Z1E2sPH.webp","/TarifWerk/_astro/haus.CDiH8WaE_ZJNUqd.webp","/TarifWerk/_astro/haus.CDiH8WaE_hkjJm.webp","/TarifWerk/_astro/ian.BbtWkhLx_Z1457UO.webp","/TarifWerk/_astro/ian.BbtWkhLx_Z1KJcnW.webp","/TarifWerk/_astro/ian.BbtWkhLx_Z2i5mcS.webp","/TarifWerk/_astro/ian.BbtWkhLx_ZH2RK5.webp","/TarifWerk/_astro/ian.BbtWkhLx_ZaGHV9.webp","/TarifWerk/_astro/ian.BbtWkhLx_ZumBvV.webp","/TarifWerk/_astro/ian.BbtWkhLx_aX4rD.webp","/TarifWerk/_astro/immobilien.B-HF9Few_1cgrsL.webp","/TarifWerk/_astro/immobilien.B-HF9Few_1gvkQE.webp","/TarifWerk/_astro/immobilien.B-HF9Few_2dedph.webp","/TarifWerk/_astro/immobilien.B-HF9Few_HFTvP.webp","/TarifWerk/_astro/immobilien.B-HF9Few_JJG6h.webp","/TarifWerk/_astro/immobilien.B-HF9Few_ZHIPcI.webp","/TarifWerk/_astro/immobilien.B-HF9Few_fef79.webp","/TarifWerk/_astro/index.astro_astro_type_script_index_0_lang.BmYT2TYX.js","/TarifWerk/_astro/internet.qj_7_8Ev_15bJwm.webp","/TarifWerk/_astro/internet.qj_7_8Ev_1CKHfm.webp","/TarifWerk/_astro/internet.qj_7_8Ev_1KEv9E.webp","/TarifWerk/_astro/internet.qj_7_8Ev_2tk4jS.webp","/TarifWerk/_astro/internet.qj_7_8Ev_2uwkLq.webp","/TarifWerk/_astro/internet.qj_7_8Ev_T3Dbh.webp","/TarifWerk/_astro/internet.qj_7_8Ev_Vby3z.webp","/TarifWerk/_astro/internet.qj_7_8Ev_Z148tpy.webp","/TarifWerk/_astro/internet.qj_7_8Ev_Z14x5uj.webp","/TarifWerk/_astro/internet.qj_7_8Ev_Z23D9ie.webp","/TarifWerk/_astro/internet.qj_7_8Ev_Z2ofsOG.webp","/TarifWerk/_astro/internet.qj_7_8Ev_Z52pBD.webp","/TarifWerk/_astro/internet.qj_7_8Ev_ZCo4bl.webp","/TarifWerk/_astro/internet.qj_7_8Ev_ZdPMcI.webp","/TarifWerk/_astro/klima.BNN4HegD_1Vo7eK.webp","/TarifWerk/_astro/klima.BNN4HegD_1i5qKj.webp","/TarifWerk/_astro/klima.BNN4HegD_7Pz3f.webp","/TarifWerk/_astro/klima.BNN4HegD_Z1cuTqf.webp","/TarifWerk/_astro/klima.BNN4HegD_Z2e4EF2.webp","/TarifWerk/_astro/klima.BNN4HegD_Z2subtE.webp","/TarifWerk/_astro/klima.BNN4HegD_fLHB0.webp","/TarifWerk/_astro/ladekosten.astro_astro_type_script_index_0_lang.BU3kEHfp.js","/TarifWerk/_astro/manrope-latin-ext-wght-normal.C-cYlMBm.woff2","/TarifWerk/_astro/manrope-latin-wght-normal.B6Sd7_ZV.woff2","/TarifWerk/_astro/marvin-egenolf.CtKYhE8v_1M9SWr.webp","/TarifWerk/_astro/marvin-egenolf.CtKYhE8v_1P1wS2.webp","/TarifWerk/_astro/marvin-egenolf.CtKYhE8v_Z1YkIs4.webp","/TarifWerk/_astro/marvin-egenolf.CtKYhE8v_Z2adi6a.webp","/TarifWerk/_astro/marvin-egenolf.CtKYhE8v_ZYwB2.webp","/TarifWerk/_astro/marvin-egenolf.CtKYhE8v_tASHX.webp","/TarifWerk/_astro/marvin-egenolf.CtKYhE8v_wk1tB.webp","/TarifWerk/_astro/motion.Dqr-rR5z.js","/TarifWerk/_astro/page.B3sWyS9n.js","/TarifWerk/_astro/sicherheit.SFjVjrZe_11fysX.webp","/TarifWerk/_astro/sicherheit.SFjVjrZe_1wfQ4x.webp","/TarifWerk/_astro/sicherheit.SFjVjrZe_Z1KGTYV.webp","/TarifWerk/_astro/sicherheit.SFjVjrZe_Z26iRBY.webp","/TarifWerk/_astro/sicherheit.SFjVjrZe_Z2qUccL.webp","/TarifWerk/_astro/sicherheit.SFjVjrZe_Z88nxg.webp","/TarifWerk/_astro/sicherheit.SFjVjrZe_Z8e2Sv.webp","/TarifWerk/_astro/sicherheit.SFjVjrZe_ZsP0vy.webp","/TarifWerk/_astro/smart-home.SwnlgD9A_1gBjYB.webp","/TarifWerk/_astro/smart-home.SwnlgD9A_2dkcxe.webp","/TarifWerk/_astro/smart-home.SwnlgD9A_2hxS01.webp","/TarifWerk/_astro/smart-home.SwnlgD9A_Z172KdR.webp","/TarifWerk/_astro/smart-home.SwnlgD9A_ZkKu8E.webp","/TarifWerk/_astro/smart-home.SwnlgD9A_Zv4xzK.webp","/TarifWerk/_astro/smart-home.SwnlgD9A_yTNKC.webp","/TarifWerk/_astro/solar.DE-h-WST_1CD1Yt.webp","/TarifWerk/_astro/solar.DE-h-WST_1EI2lD.webp","/TarifWerk/_astro/solar.DE-h-WST_1Gd8LT.webp","/TarifWerk/_astro/solar.DE-h-WST_OH9bh.webp","/TarifWerk/_astro/solar.DE-h-WST_Z1EKe9X.webp","/TarifWerk/_astro/solar.DE-h-WST_Z2d2hIW.webp","/TarifWerk/_astro/solar.DE-h-WST_Z2fX200.webp","/TarifWerk/_astro/solar.DE-h-WST_ZXQN6z.webp","/TarifWerk/_astro/solar.DE-h-WST_duhDl.webp","/TarifWerk/_astro/solar.DE-h-WST_iepLQ.webp","/TarifWerk/_astro/solar.DE-h-WST_rGjGo.webp","/TarifWerk/_astro/tarifwerk-schriftzug.DZxdPDQe_1U9Xeb.webp","/TarifWerk/_astro/tarifwerk-schriftzug.DZxdPDQe_3G0zY.webp","/TarifWerk/_astro/tarifwerk-schriftzug.DZxdPDQe_Z1FGL9O.webp","/TarifWerk/_astro/tarifwerk-schriftzug.DZxdPDQe_lEC5F.webp","/TarifWerk/_astro/tarifwerk-zeichen.Dk48QAsO_1P5rL2.webp","/TarifWerk/_astro/tarifwerk-zeichen.Dk48QAsO_UhvsM.avif","/TarifWerk/_astro/tarifwerk-zeichen.Dk48QAsO_Z1d5P1i.webp","/TarifWerk/_astro/tarifwerk-zeichen.Dk48QAsO_Z22nYw8.webp","/TarifWerk/_astro/versicherungen.XHVxrqVD_23QfC8.webp","/TarifWerk/_astro/versicherungen.XHVxrqVD_2lqjsP.webp","/TarifWerk/_astro/versicherungen.XHVxrqVD_4b5RC.webp","/TarifWerk/_astro/versicherungen.XHVxrqVD_5agRJ.webp","/TarifWerk/_astro/versicherungen.XHVxrqVD_Z19Fc0g.webp","/TarifWerk/_astro/versicherungen.XHVxrqVD_Z1WakMn.webp","/TarifWerk/_astro/versicherungen.XHVxrqVD_ZdnWX5.webp","/TarifWerk/_astro/versicherungen.XHVxrqVD_Zn2lS2.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_1SJYXp.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_2kAlN6.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_2muWyH.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_2ntGV7.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_CUz5Y.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_EjOUE.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_Z15ehTt.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_Z1RHche.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_Z1ode1.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_ZXkNDe.webp","/TarifWerk/_astro/waermepumpe.lvqVRVx1_Zoa56v.webp","/TarifWerk/_astro/wallbox.BMuKkSre_1fLNjs.webp","/TarifWerk/_astro/wallbox.BMuKkSre_2evTRe.webp","/TarifWerk/_astro/wallbox.BMuKkSre_Z24toLh.webp","/TarifWerk/_astro/wallbox.BMuKkSre_ZSWCxA.webp","/TarifWerk/_astro/wallbox.BMuKkSre_ZX7TWl.webp","/TarifWerk/_astro/wallbox.BMuKkSre_ZYPWS3.webp","/TarifWerk/_astro/wallbox.BMuKkSre_Zzc56P.webp","/TarifWerk/agb/","/TarifWerk/aktuell/","/TarifWerk/anfrage/","/TarifWerk/apple-icon.png","/TarifWerk/assistent.json","/TarifWerk/berater/","/TarifWerk/berater/amin/","/TarifWerk/berater/anna/","/TarifWerk/berater/denis-resner/","/TarifWerk/berater/ian/","/TarifWerk/berater/marvin-egenolf/","/TarifWerk/beratung/frankfurt-am-main/","/TarifWerk/beratung/mainz/","/TarifWerk/beratung/wiesbaden/","/TarifWerk/datenschutz/","/TarifWerk/erstinformation/","/TarifWerk/faq/","/TarifWerk/favicon.ico","/TarifWerk/freund-werben/","/TarifWerk/icon-192.png","/TarifWerk/icon-48.png","/TarifWerk/impressum/","/TarifWerk/karriere/","/TarifWerk/ki-digitalisierung/","/TarifWerk/kontakt/","/TarifWerk/kunden-app/","/TarifWerk/leistungen/","/TarifWerk/leistungen/edelmetalle/","/TarifWerk/leistungen/immobilien/","/TarifWerk/leistungen/internet-glasfaser-tv/","/TarifWerk/leistungen/klimaanlagen/","/TarifWerk/leistungen/sicherheitsloesungen/","/TarifWerk/leistungen/smart-home/","/TarifWerk/leistungen/solar-photovoltaik/","/TarifWerk/leistungen/strom-gas/","/TarifWerk/leistungen/versicherungen/","/TarifWerk/leistungen/waermepumpe/","/TarifWerk/leistungen/wallbox-e-mobilitaet/","/TarifWerk/offline/","/TarifWerk/optimierungsservice/","/TarifWerk/ratgeber/","/TarifWerk/ratgeber/grundversorgung-strom-kuendigen/","/TarifWerk/ratgeber/handyvertrag-internet-kuendigen-fristen/","/TarifWerk/ratgeber/photovoltaik-angebot-pruefen/","/TarifWerk/rechner/","/TarifWerk/rechner/bandbreite/","/TarifWerk/rechner/ladekosten/","/TarifWerk/tarifwerk-icon-512.png","/TarifWerk/tarifwerk-icon-maskable-512.png","/TarifWerk/ueber-uns/","/TarifWerk/widerruf/"];
const OFFLINE = BASE + 'offline/';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // Datensparmodus oder sehr langsames Netz: Fotos nicht vorab laden (Texte, Rechner, Styles schon).
    // Angesehene Fotos landen trotzdem im Speicher (siehe unten, „Speicher zuerst“).
    const c = self.navigator && self.navigator.connection;
    const lean = !!c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''));
    const list = lean ? PRECACHE.filter((u) => !/\.(webp|avif|png|jpe?g)$/i.test(u)) : PRECACHE;
    // Dateien unter _astro/ tragen ihren Inhalt im Namen und ändern sich nie: aus der Vorversion übernehmen statt neu laden.
    const alt = [];
    for (const k of await caches.keys()) if (k !== VERSION && k.startsWith('tw-')) alt.push(await caches.open(k));
    const ausAlt = async (u) => { for (const a of alt) { const r = await a.match(u); if (r) return r; } return null; };
    // Einzeln laden, damit eine fehlende Datei nicht alles abbricht.
    await Promise.allSettled(list.map(async (u) => {
      if (u.startsWith(BASE + '_astro/')) { const r = await ausAlt(u); if (r) return cache.put(u, r); }
      return cache.add(new Request(u, { cache: 'reload' }));
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION && k.startsWith('tw-')) await caches.delete(k);
    await self.clients.claim();
  })());
});

const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;

  // Seiten: Netz zuerst (immer aktuell), offline aus dem Speicher.
  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await Promise.race([fetch(req), timeout(4000)]);
        if (res && res.ok) cache.put(url.pathname, res.clone());
        return res;
      } catch {
        let path = url.pathname;
        if (!path.endsWith('/') && !/\.[a-z0-9]+$/i.test(path)) path += '/';
        return (await cache.match(path, { ignoreSearch: true })) || (await cache.match(OFFLINE)) || Response.error();
      }
    })());
    return;
  }

  // Dateien (gehasht/unveränderlich): Speicher zuerst.
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch {
      return Response.error();
    }
  })());
});
