0. Call Flow login OKX Wallet
1. Go to URL: https://inception.dachain.io
2. Wait Element Xpath: //button[text()="Connect"]
3. Click Xpath //button[text()="Connect"]
4. Wait Element Xpath: //span[text()="WALLET"]
5. Click Xpath //span[text()="WALLET"]
6. Delay 5s
7. Excute JS: "function findElementInShadow(root, selector, text) {
    // Tìm tất cả các element khớp với selector trong root hiện tại
    const elements = root.querySelectorAll(selector);
    for (const el of elements) {
        if (el.textContent.trim() === text) {
            return el;
        }
    }

    // Tìm kiếm trong các Shadow Root của các element con
    const allElements = root.querySelectorAll('*');
    for (const el of allElements) {
        if (el.shadowRoot) {
            const found = findElementInShadow(el.shadowRoot, selector, text);
            if (found) return found;
        }
    }

    return null;
}

// Cách sử dụng:
const okxWalletTag = findElementInShadow(document.body, 'wui-text', 'OKX Wallet');

if (okxWalletTag) {
    console.log("Đã tìm thấy thẻ:", okxWalletTag);
    // Bạn có thể click hoặc làm gì đó ở đây
     okxWalletTag.click();
} else {
    console.log("Không tìm thấy thẻ!");
}"
8. Switch pop up OKX Wallet (- `waitForPopup(action)` - thuc hien action va doi popup.
- `activePopup(...)` - chuyen sang popup.)
9. Wait Element //div[text()="Connect"]
10. If have Element //div[text()="Connect"] => Click //div[text()="Connect"]
11. `activeDefault()` - quay ve tab/mac dinh ban dau.
11. delay 300s



