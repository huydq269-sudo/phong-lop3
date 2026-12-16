from verify_ioe_v33 import CHROME, ROOT, QuietHandler, ThreadingHTTPServer, Thread, partial
from playwright.sync_api import sync_playwright, expect

with ThreadingHTTPServer(("127.0.0.1",0),partial(QuietHandler,directory=ROOT)) as server:
 Thread(target=server.serve_forever,daemon=True).start()
 url=f"http://127.0.0.1:{server.server_port}/"
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=CHROME)
  c=b.new_context(viewport={"width":1366,"height":768})
  p=c.new_page()
  errors=[]
  p.on("pageerror",lambda e: errors.append(str(e)))
  p.on("response",lambda r: errors.append(r.url) if r.status>=400 and r.url.startswith(url) else None)
  p.goto(url+"b_t_p_l_i_luy_n_g_10_ng_n.html")
  assert p.evaluate("document.documentElement.scrollHeight") == 768
  assert p.locator("#hands-overlay").count()==1
  p.evaluate("localStorage.setItem('mo_guard','untouched')")
  p.get_by_role("link",name="Đề thi Tin học").click()
  p.wait_for_function("navigator.serviceWorker.controller")
  for d in range(3):
   p.locator("#pick").select_option(str(d))
   expect(p.locator("input[type=radio]")).to_have_count(32)
   expect(p.locator("#paper > section")).to_have_count(14)
   answers=p.evaluate("questions().map(q=>q.answers[0])")
   for i,answer in enumerate(answers):
    field=p.locator("[name=q"+str(i)+"]")
    if i<8:
     field.evaluate_all("(els,val)=>els.find(e=>e.value===val).click()",answer)
    elif i in (10,11): field.select_option(answer)
    else: field.fill("sai thử" if d==0 and i==8 else answer)
   p.locator("#submit").click()
   expect(p.locator("#result")).to_contain_text("9/10" if d==0 else "10/10")
   expect(p.locator("#tin-boss.defeated")).to_have_count(1)
   expect(p.locator("#hub-v3-cutscene-backdrop")).to_have_count(1)
   p.evaluate("document.getElementById('hub-v3-cutscene-backdrop')?.remove()")
  assert p.evaluate("Mastery.loadSrs().history.filter(s=>s.subject==='tin').length")==3
  assert p.evaluate("Mastery.loadSrs().items['tin:0:8'].subject")=="tin"
  p.evaluate("HubV2.setParentMode(true);draw()")
  expect(p.locator(".guide")).to_have_count(14)
  p.evaluate("for(let i=0;i<7;i++) Mastery.recordWrong({id:'test:'+i,skillTag:'Dạng thử',prompt:'Câu thử',correctAnswer:'a'})")
  p.evaluate("Mastery.openParentReportModal()")
  p.locator("#report-weakest-five").click()
  assert "1/5" in p.locator("#mastery-srs-modal").inner_text()
  assert p.evaluate("localStorage.getItem('mo_guard')")=="untouched"
  p.set_viewport_size({"width":390,"height":844})
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
  p.wait_for_function("caches.has('phong-lop3-v3.7.3')")
  c.set_offline(True)
  p.reload(wait_until="domcontentloaded")
  expect(p.locator("#result")).to_contain_text("10/10")
  c.set_offline(False)
  flex_ok = p.evaluate("""() => {
    const cases = [
      [0, 9, 'chuột máy tính', true],
      [0, 9, 'con chuột ạ', true],
      [0, 12, 'con lấy khăn lau khô tay ạ', true],
      [0, 12, 'không lau khô', false],
      [0, 13, 'không ạ', true],
      [0, 13, 'dạ con không gửi đâu ạ', true],
      [0, 13, 'có gửi', false],
      [1, 8, 'thư mục con', true],
      [1, 8, 'con không biết', false],
      [1, 9, 'phím J', true],
      [1, 12, 'con nên ngồi xa hơn ạ', true],
      [1, 12, 'gần hơn', false],
      [1, 13, 'em báo cho bố mẹ ạ', true],
      [2, 12, 'có 2 nhóm ạ', true],
      [2, 12, '3 nhóm', false],
      [2, 13, 'con nên tránh xa và báo người lớn', true],
      [2, 13, 'tới gần', false]
    ];
    for (const [dIdx, qIdx, val, exp] of cases) {
      idx = dIdx;
      const q = questions()[qIdx];
      const got = check(q, val);
      if (got !== exp) return `Mismatch đề ${dIdx+1} câu ${qIdx+1} val='${val}': got=${got} exp=${exp}`;
    }
    return 'OK';
  }""")
  assert flex_ok == 'OK', flex_ok
  assert not errors,errors
  print("Tin học: 3 đề, 9/10 và 10/10, chấm linh hoạt, SRS/báo cáo, ôn 5, mo_guard, mobile, cache ngoại tuyến OK")
  b.close()

 server.shutdown()
