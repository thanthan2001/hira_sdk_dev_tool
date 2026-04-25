1. Go to: chrome://extensions/
2. set variable passOKX=ThanThan12
2. Delay 2-3s
3. Get Extention ID:"chrome.management.getAll().then(exts => {
  const okx = exts.find(e => e.name.includes("OKX"));
  console.log(okx?.id);
  return okx?.id;
});" => Trả về biến okxID;
4. Go to URL: chrome-extension://$okxID/notification.html#/unlock
5. Wait Element: //input[@data-testid="okd-input"]
6. If have element //input[@data-testid="okd-input"] -> type(selector, value)` - nhap du lieu $passOKX vào xpath//input[@data-testid="okd-input"]
7. Wait Element //span[text()="Unlock"]
8. If has Element //span[text()="Unlock"] -> Click //span[text()="Unlock"]
9. delay 300s