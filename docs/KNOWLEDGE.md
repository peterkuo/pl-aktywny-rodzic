# KNOWLEDGE — `pl-aktywny-rodzic`

## 🎯 願景、憲法與真人原話
- 波蘭 2026 年 **Program Aktywny Rodzic**（*Aktywni rodzice w pracy* / *Aktywnie w żłobku* / *Aktywnie w domu* 三軌互斥）＋ **Rodzina 800+** 全離線試算工具，精準對齊波蘭 2026 年一次官方法源（Dz.U. 2026 poz. 532 t.j.、Dz.U. 2025 poz. 1242、M.P. 2025 poz. 283、M.P. 2026 poz. 318、Dz.U. 2016 poz. 195）。
- 嚴守 Truth-First Constitution：禁止從程式反推 Oracle，所有 28 筆 Oracle 皆獨立手算自一次官方法源；`2027-01-01` 生效之 2027 最低工資（4,950 PLN）屬 `enacted-future`，嚴禁提前套用於 2026 計算。

## 💡 給人看的技術真相與決策依據
- **2,200 PLN 托嬰月費懸崖（M.P. 2025 poz. 283 & M.P. 2026 poz. 318）**：托嬰月費（不含餐費 *wyżywienie*）超過 `2,200.00 PLN` 即完全失去 *Aktywnie w żłobku*（`0.00 PLN`，非部分補助），同時因幼兒就讀托嬰機構而依 Art. 9 ust. 1 排除 *Aktywni rodzice w pracy*，僅餘 Art. 21 pkt 3 之 *Aktywnie w domu*（`500.00 PLN`）作為 12–35 月齡法定備援。
- **單親與優惠 ZUS 規則（Art. 10 ust. 4–7）**：雙親家庭中享 *preferencyjne składki* 或 *ulga na start*（法定推計基數 30% = `1,441.80 PLN`）者個人下限為 30%，但合計仍須達 100%（`4,806.00 PLN`）；單親家庭則個人即須達 100%（`4,806.00 PLN`），僅靠 30% 優惠基數不足。
- **輪流監護（*opieka naprzemienna*，Art. 15 ust. 8）**：三軌與 800+ 均減半（50/50），且 *Aktywnie w żłobku* 各方給付額不得超過該方實際負擔之托嬰費份額 `min(parentStayFeeShare, cap/2)`。
- **v1 明確範圍界定**：僅涵蓋標準單月資格（不含失業寬限期 Art. 11 ust. 4 與 800+ 出生/滿 18 歲當月按日比例進位至 0.10 PLN）。

## ⭐ 核心決策與踩坑解法
- 全數採用 BigInt 整數 grosze（`moneyDigits: 2`）運算，避免 `1,441.80`、`2,200.01` 等小數浮點誤差。
- `privacy.share = "none"` 與 strict opt-in 儲存（未勾選前 0 次 `localStorage` 寫入）；Share 預設只分享乾淨網址，勾選 `#shareIncludeScenarioBtn` 才附帶文字摘要，並靜默處理 `AbortError`。

## 📥 近期收件區
- `2026-12-30`：完成 R0 雙核（0 P0，已吸收全部 P1/P2 細節）並以 `calculator-kit` v1.1.0 建置 v1。
