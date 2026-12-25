// Tek adres: https://donmezlertoptangida.com (http ve www buraya yönlenir)
const ANA = "donmezlertoptangida.com";
const ESKI = { "/hizmetlerimiz": "/hizmetler", "/resim-galerisi": "/#galeri", "/index": "/", "/index.html": "/", "/hizmetler.html": "/hizmetler", "/hakkinda.html": "/hakkinda", "/iletisim.html": "/iletisim" };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const bizim = url.hostname === ANA || url.hostname === "www." + ANA;
    const yol = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") || "/" : "/";
    const hedef = ESKI[yol] || yol;
    const degisti = hedef !== url.pathname;
    if (bizim && (url.protocol === "http:" || url.hostname !== ANA || degisti)) {
      const [p, h] = hedef.split("#");
      return Response.redirect("https://" + ANA + p + url.search + (h ? "#" + h : ""), 301);
    }
    const yanit = await env.ASSETS.fetch(request);
    if (bizim) return yanit;
    // Geçici workers.dev adresi Google'da çıkmasın
    const kopya = new Response(yanit.body, yanit);
    kopya.headers.set("X-Robots-Tag", "noindex");
    return kopya;
  },
};
