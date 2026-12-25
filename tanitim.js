// Tanıtım sayfası: görev çubuğundaki saat, ses panosu (dört dilde replikler) ve videoların birbirini susturması.
// Replik metinleri sayfaya gömülü (window.REPLIK: kimlik -> dil -> metin; hazirla.py oyunun verisinden alır).
(() => {
  const KOK = document.body.dataset.kok || "";
  const SAYFA_DILI = document.body.dataset.dil || "en";

  // Görev çubuğundaki dijital saat: ziyaretçinin kendi saati, kendi biçiminde.
  const dijital = document.getElementById("dijital");
  const saatiYaz = () => { dijital.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); };
  if (dijital) { saatiYaz(); setInterval(saatiYaz, 20000); }

  // Ses: tek çalar. Çalan düğme ve o bölümdeki kukla işaretlenir; yeniden tıklanınca susar.
  const calar = new Audio();
  let calan = null;
  const kuklalar = () => document.querySelectorAll("#dinle-kukla, .hero-karakter .kukla");
  function sus() {
    calar.pause();
    calan?.classList.remove("caliyor");
    kuklalar().forEach((k) => k.classList.remove("konusuyor"));
    calan = null;
  }
  function cal(dugme, kimlik, dil, kukla) {
    const ayni = calan === dugme;
    sus();
    if (ayni) return;
    document.querySelectorAll("video").forEach((v) => v.pause());
    calar.src = `${KOK}varlik/ses/${dil}/${kimlik}.mp3`;
    calar.play().then(() => {
      calan = dugme;
      dugme.classList.add("caliyor");
      kukla?.classList.add("konusuyor");
    }).catch(() => {});
  }
  calar.addEventListener("ended", sus);
  calar.addEventListener("error", sus);

  // Ses panosu: dil düğmesi metinleri ve sesi o dile çevirir.
  let sesDili = SAYFA_DILI;
  const dinleKukla = document.getElementById("dinle-kukla");
  document.querySelectorAll(".ses-dil").forEach((d) => d.addEventListener("click", () => {
    sus();
    sesDili = d.dataset.dil;
    document.querySelectorAll(".ses-dil").forEach((o) => o.classList.toggle("secili", o === d));
    document.querySelectorAll(".replik").forEach((r) => {
      const soz = r.querySelector(".soz");
      soz.textContent = window.REPLIK[r.dataset.replik]?.[sesDili] ?? soz.textContent;
      soz.lang = sesDili === "zh" ? "zh-Hans" : sesDili;
    });
  }));
  document.querySelectorAll(".replik").forEach((r) => r.addEventListener("click", () => cal(r, r.dataset.replik, sesDili, dinleKukla)));

  // Baştaki saat: tıklanınca balonundaki repliği söyler.
  const bas = document.querySelector(".hero-karakter");
  bas?.addEventListener("click", () => cal(bas, bas.dataset.replik, bas.dataset.dil, bas.querySelector(".kukla")));

  // Dil listesi dışına tıklanınca ya da Esc ile kapanır.
  const dilListesi = document.querySelector(".ust-dil");
  if (dilListesi) {
    document.addEventListener("click", (e) => { if (!dilListesi.contains(e.target)) dilListesi.open = false; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") dilListesi.open = false; });
  }

  // Bir video başlayınca öbürleri ve replik susar.
  document.querySelectorAll("video").forEach((v) => v.addEventListener("play", () => {
    sus();
    document.querySelectorAll("video").forEach((o) => o !== v && o.pause());
  }));
})();
