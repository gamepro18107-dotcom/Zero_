(() => {
  function draw(selector, value) {
    const el = document.querySelector(selector);
    if (!el) return;
    if (!window.JsBarcode) { el.outerHTML = `<div class="notice">條碼庫未載入，條碼編號：${escapeHtml(value)}</div>`; return; }
    window.JsBarcode(el, String(value), {format:"CODE128", displayValue:true, fontSize:14, height:58, margin:4, lineColor:"#111"});
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  window.ZERO_BARCODE = {draw};
})();
