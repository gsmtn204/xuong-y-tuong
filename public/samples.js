// Bài mẫu soạn sẵn: xem được ngay, không gọi AI.
// Cùng định dạng với hướng dẫn do AI trả về. Trong _stepSvg, <g data-step="k"> là phần thêm vào ở bước k;
// data-only="1" là hình chỉ hiện ở đúng bước đó.
(() => {
  const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#fff"/>${body}</svg>`;
  const step = (k, body, only) => `<g data-step="${k}"${only ? ' data-only="1"' : ""}>${body}</g>`;
  const text = (x, y, s, size = 14, fill = "#1b1712") => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" text-anchor="middle" fill="${fill}">${s}</text>`;
  const finished = (s) => s.replace(/<g data-step="\d+" data-only="1">.*?<\/g><!--only-->/gs, "");
  const only = (k, body) => step(k, body, true) + "<!--only-->";

  // 1. Thiệp cành mai
  const petals = (x, y, r) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + r * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(y - r * Math.cos(a * Math.PI / 180)).toFixed(1)}" r="${r * 0.72}" fill="#ffc21a" stroke="#b97f00"/>`).join("");
  const spots = [[172, 108, 15], [226, 84, 13], [240, 142, 15], [178, 172, 12]];
  const card = svg(
    step(1, '<rect x="120" y="30" width="160" height="240" rx="4" fill="#d7263d" stroke="#7d1020" stroke-width="2"/><path d="M127 34v232" stroke="#7d1020" stroke-dasharray="5 5"/>') +
    step(2, '<path d="M150 250C160 205 200 190 205 150S225 90 262 58M203 160C185 140 178 125 170 104M196 183C215 170 228 158 244 140" fill="none" stroke="#4a2c17" stroke-width="7" stroke-linecap="round"/>') +
    only(3, '<rect x="20" y="70" width="76" height="76" fill="#ffc21a" stroke="#b97f00"/><circle cx="58" cy="108" r="24" fill="none" stroke="#1b1712" stroke-dasharray="4 4"/>' + text(58, 166, "5 cánh/hoa")) +
    step(4, spots.map(([x, y, r]) => petals(x, y, r)).join("")) +
    step(5, spots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#d7263d" stroke="#fff"/>`).join("") + '<path d="M255 72q14-12 18 4q-12 8-18-4M160 215q-20-6-18 12q14 4 18-12" fill="#3f8f4f"/>') +
    step(6, '<rect x="196" y="214" width="72" height="36" rx="4" fill="#fff6da"/>' + text(232, 237, "Mừng Tết", 14, "#a3162a")));

  // 2. Đèn lồng giấy gấp nếp
  const slits = Array.from({ length: 9 }, (_, i) => 122 + i * 19.5);
  const lantern = svg(
    only(1, '<rect x="90" y="70" width="220" height="150" fill="#ff8a3d" stroke="#8a3b00" stroke-width="2"/><path d="M90 145h220" stroke="#8a3b00" stroke-width="2" stroke-dasharray="8 6"/>' + text(200, 250, "Gấp đôi theo chiều dài")) +
    only(2, '<rect x="100" y="100" width="200" height="90" fill="#ff8a3d" stroke="#8a3b00" stroke-width="2"/><path d="M100 118h200" stroke="#1b1712" stroke-dasharray="5 5"/>' + slits.map((x) => `<path d="M${x} 190v-70" stroke="#1b1712" stroke-width="2"/>`).join("") + text(200, 86, "Mép hở: chừa 2 cm") + text(200, 215, "Cắt từ nếp gấp lên")) +
    step(3, '<path d="M150 90v130M250 90v130" stroke="#ffd166" stroke-width="2"/><rect x="150" y="84" width="100" height="142" fill="#ffd166"/>') +
    step(4, [-1, -0.72, -0.42, -0.14, 0.14, 0.42, 0.72, 1].map((t) => `<path d="M${200 + 50 * t} 92Q${200 + 118 * t} 155 ${200 + 50 * t} 218" fill="none" stroke="#e4571b" stroke-width="13"/>`).join("") + '<rect x="146" y="74" width="108" height="22" rx="3" fill="#ff8a3d" stroke="#8a3b00"/><rect x="146" y="214" width="108" height="22" rx="3" fill="#ff8a3d" stroke="#8a3b00"/>') +
    step(5, '<path d="M150 78Q200 0 250 78" fill="none" stroke="#8a3b00" stroke-width="8"/>') +
    step(6, [165, 182, 200, 218, 235].map((x) => `<path d="M${x} 236v36" stroke="#d7263d" stroke-width="6"/>`).join("") + [168, 200, 232].map((x) => `<circle cx="${x}" cy="85" r="5" fill="#fff6da"/><circle cx="${x}" cy="225" r="5" fill="#fff6da"/>`).join("")));

  // 3. Tranh thuyền giấy đêm trăng
  const boatLines = "M140 190l20 36h80l20-36-38 12-22-44-22 44z";
  const boat = svg(
    step(1, '<rect x="40" y="25" width="320" height="250" fill="none" stroke="#9a9a9a" stroke-width="1.5"/><path d="M40 175h320" stroke="#9a9a9a" stroke-width="1.5"/><circle cx="285" cy="80" r="32" fill="none" stroke="#9a9a9a" stroke-width="1.5"/>') +
    step(2, `<path d="${boatLines}M178 202l22 24 22-24" fill="none" stroke="#9a9a9a" stroke-width="1.5"/>`) +
    // Lớp màu nước nằm dưới lớp sáp trong hình thành phẩm nên vẽ nền ở bước 4, rồi vẽ lại các hình sáp ở bước 5.
    step(3, '<circle cx="285" cy="80" r="32" fill="#ffd166"/><path d="M262 205h46M268 220h34M274 235h22M70 215h40M95 245h50M310 255h34" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/>' + `<path d="${boatLines}" fill="#fff6da"/>`) +
    step(4, '<rect x="41" y="26" width="318" height="149" fill="#27408b"/><rect x="41" y="26" width="318" height="60" fill="#1b2a63" opacity=".6"/><rect x="41" y="175" width="318" height="99" fill="#1f6f8b"/>' +
      '<circle cx="285" cy="80" r="42" fill="#ffd166" opacity=".25"/><circle cx="285" cy="80" r="32" fill="#ffd166"/><path d="M262 205h46M268 220h34M274 235h22M70 215h40M95 245h50M310 255h34" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/>' + `<path d="${boatLines}" fill="#fff6da"/>`) +
    step(5, `<path d="M160 226h80l-18-24-22 24-22-24z" fill="#e8c77a"/><path d="${boatLines}M178 202l22 24 22-24" fill="none" stroke="#1b1712" stroke-width="3" stroke-linejoin="round"/>` + [[80, 60], [130, 95], [185, 55], [95, 130], [225, 110], [335, 135]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join("")));

  const make = (id, svgText, g) => ({ nguon: [], ...g, _id: id, _svg: finished(svgText), _stepSvg: svgText });
  window.XYT_SAMPLES = [
    make("mau1", card, {
      _topic: "Tết", _kind: "thu_cong", _age: "6–8 tuổi", tieu_de: "Thiệp Tết cành mai giấy nổi",
      tom_tat: "Tấm thiệp đỏ có cành mai vàng. Cánh hoa chỉ dán ở giữa nên hơi vểnh lên như hoa thật.",
      do_kho: "de", thoi_gian_phut: 40, doi_tuong: "6–8 tuổi",
      nguyen_lieu: [
        { ten: "Giấy bìa đỏ", so_luong: "1 tờ A5 (15 × 21 cm)", thay_the: "bìa lịch cũ dán giấy đỏ" },
        { ten: "Giấy màu vàng", so_luong: "1 tờ 15 × 15 cm" },
        { ten: "Giấy màu nâu, đỏ, xanh lá, trắng", so_luong: "mỗi màu 1 mẩu nhỏ" },
        { ten: "Keo sữa hoặc hồ khô", so_luong: "1 lọ nhỏ" }],
      dung_cu: ["Kéo đầu tròn", "Bút chì", "Bút dạ đen", "Đồng xu nhỏ hoặc nắp chai để đồ hình tròn"],
      chuan_bi: ["Lót giấy báo lên bàn", "Rửa và lau khô tay để thiệp không bị bẩn"],
      cac_buoc: [
        { tieu_de: "Gấp thân thiệp", chi_tiet: "Đặt tờ bìa đỏ nằm ngang, gấp cạnh trái sang trùng cạnh phải để được tấm thiệp đứng cỡ 10,5 × 15 cm. Miết nếp gấp bằng cạnh thước. Đặt nếp gấp ở bên trái.", meo: "Khớp hai góc trước rồi mới miết để thiệp không bị lệch.", thoi_gian_phut: 3 },
        { tieu_de: "Dán cành mai", chi_tiet: "Xé hoặc cắt giấy nâu thành một dải cong dài khoảng 13 cm và hai nhánh ngắn 4 cm. Dán dải dài từ góc dưới bên trái lên góc trên bên phải, rồi dán hai nhánh.", meo: "Xé bằng tay làm mép giấy sần, giống vỏ cây hơn.", thoi_gian_phut: 7 },
        { tieu_de: "Cắt cánh hoa", chi_tiet: "Đồ 20 hình tròn cỡ 1,5 cm lên giấy vàng rồi cắt ra. Mỗi bông cần 5 cánh, đủ cho 4 bông.", meo: "Gấp giấy làm 4 lớp để cắt được 4 cánh một lần. Nếu giấy dày, nhờ người lớn cắt giúp.", thoi_gian_phut: 10 },
        { tieu_de: "Dán hoa nổi", chi_tiet: "Chấm một chút keo vào một đầu của mỗi cánh. Dán 5 cánh chụm đầu có keo vào nhau thành vòng. Dán 4 bông dọc theo cành, rồi dùng ngón tay bẻ nhẹ đầu cánh lên.", meo: "Chỉ dán phần giữa bông. Bôi keo cả cánh thì hoa sẽ bẹp.", thoi_gian_phut: 10 },
        { tieu_de: "Thêm nhụy và lá", chi_tiet: "Cắt 4 chấm tròn đỏ cỡ 5 mm dán vào giữa hoa. Cắt vài chiếc lá xanh nhỏ dán sát cành.", meo: "Có thể chấm nhụy bằng bút dạ đỏ cho nhanh.", thoi_gian_phut: 5 },
        { tieu_de: "Viết lời chúc", chi_tiet: "Dán mẩu giấy trắng cỡ 4 × 2 cm ở góc dưới bên phải và viết “Mừng Tết”. Mở thiệp, viết lời chúc bên trong.", meo: "Viết nháp bằng bút chì trước.", thoi_gian_phut: 5 }],
      an_toan: ["Trẻ dùng kéo đầu tròn và có người lớn ngồi cùng.", "Cất các mẩu giấy nhỏ xa tầm tay em bé dưới 3 tuổi."],
      hoan_thien: "Để thiệp mở cho khô khoảng 15 phút. Không đè vật nặng lên vì hoa sẽ bẹp.",
      bien_tau: ["Đổi giấy vàng thành hồng để làm cành đào.", "Dán thêm một phong bao nhỏ bên trong để đựng lì xì."] }),
    make("mau2", lantern, {
      _topic: "Trung thu", _kind: "thu_cong", _age: "6–8 tuổi", tieu_de: "Đèn lồng giấy lõi vàng",
      tom_tat: "Đèn lồng giấy cam phình tròn, có ống giấy vàng bên trong nên trông như đang sáng dù không cần đèn.",
      do_kho: "de", thoi_gian_phut: 30, doi_tuong: "6–8 tuổi",
      nguyen_lieu: [
        { ten: "Giấy màu cam", so_luong: "1 tờ A4", thay_the: "giấy gói quà loại dày" },
        { ten: "Giấy màu vàng", so_luong: "1 tờ A4" },
        { ten: "Giấy màu đỏ", so_luong: "nửa tờ A4" },
        { ten: "Keo sữa hoặc băng dính hai mặt", so_luong: "1 cuộn nhỏ" }],
      dung_cu: ["Kéo đầu tròn", "Thước", "Bút chì"],
      chuan_bi: ["Cắt sẵn 1 dải giấy cam 2 × 20 cm ở cạnh ngắn của tờ A4 để làm quai, phần còn lại làm thân đèn"],
      cac_buoc: [
        { tieu_de: "Gấp đôi thân đèn", chi_tiet: "Đặt tờ giấy cam nằm ngang. Gấp đôi theo chiều dài để được một dải dài và hẹp, rồi miết nếp gấp.", meo: "", thoi_gian_phut: 3 },
        { tieu_de: "Cắt các nan", chi_tiet: "Kẻ một đường cách mép hở 2 cm. Từ nếp gấp, cắt thẳng tới đường kẻ rồi dừng lại. Các đường cắt cách nhau khoảng 2 cm.", meo: "Lỗi hay gặp là cắt từ mép hở, làm tờ giấy rời ra. Luôn bắt đầu từ nếp gấp.", thoi_gian_phut: 8 },
        { tieu_de: "Làm lõi vàng", chi_tiet: "Cắt tờ giấy vàng còn cao 19 cm. Cuộn thành ống có chu vi ngắn hơn thân đèn khoảng 1 cm rồi dán mép.", meo: "Ống phải thấp hơn tờ giấy cam mở ra khoảng 2 cm thì nan mới phình được.", thoi_gian_phut: 5 },
        { tieu_de: "Quấn thân đèn", chi_tiet: "Mở tờ giấy cam ra. Dán viền trên vào đầu ống vàng, quấn một vòng. Đẩy viền dưới lên cho khớp đáy ống rồi dán, các nan sẽ cong ra ngoài.", meo: "Giữ chỗ vừa dán khoảng 20 giây cho keo bám.", thoi_gian_phut: 7 },
        { tieu_de: "Gắn quai", chi_tiet: "Dán hai đầu dải quai vào mặt trong viền trên, ở hai bên đối diện nhau.", meo: "Dán thêm một lớp băng dính nếu bé hay vung đèn.", thoi_gian_phut: 3 },
        { tieu_de: "Thêm tua và chấm trang trí", chi_tiet: "Cắt giấy đỏ thành các sợi 1 × 8 cm, dán vào mặt trong viền dưới. Dán vài chấm tròn trắng lên hai viền.", meo: "Cuộn sợi giấy quanh bút chì để tua xoăn lại.", thoi_gian_phut: 4 }],
      an_toan: ["Không đặt nến hoặc lửa vào đèn giấy. Muốn đèn sáng thì dùng đèn LED nhỏ chạy pin.", "Người lớn giữ pin cúc áo và đóng chặt nắp pin, vì trẻ nuốt phải rất nguy hiểm."],
      hoan_thien: "Treo bằng chỉ ở cửa sổ hoặc xâu nhiều chiếc thành dây trang trí.",
      bien_tau: ["Dùng giấy A5 để làm đèn mini.", "Vẽ mắt và râu để thành đèn con mèo."] }),
    make("mau3", boat, {
      _topic: "Thiên nhiên, cây lá", _kind: "ve", _age: "9–12 tuổi", tieu_de: "Thuyền giấy trên sông trăng",
      tom_tat: "Tranh sáp dầu và màu nước. Sáp đẩy nước nên trăng, sóng và con thuyền tự hiện sáng trên nền đêm.",
      do_kho: "trung_binh", thoi_gian_phut: 60, doi_tuong: "9–12 tuổi",
      nguyen_lieu: [
        { ten: "Giấy vẽ màu nước", so_luong: "1 tờ A4, khoảng 200 gsm", thay_the: "giấy vẽ dày, dán băng keo quanh mép" },
        { ten: "Sáp dầu", so_luong: "màu vàng, trắng kem, trắng" },
        { ten: "Màu nước", so_luong: "xanh đậm, xanh lam ngọc" }],
      dung_cu: ["Bút chì HB và tẩy", "Cọ bản khoảng 2 cm", "Bút mực đen chống nước", "Cốc nước, khăn giấy, băng keo giấy"],
      chuan_bi: ["Dán bốn mép giấy xuống bàn bằng băng keo giấy để giấy không cong"],
      cac_buoc: [
        { tieu_de: "Phác bố cục", chi_tiet: "Kẻ nhẹ đường mặt nước ở khoảng 3/5 chiều cao tính từ trên xuống. Vẽ mặt trăng tròn ở góc trên bên phải.", meo: "Vẽ thật nhạt, vì màu nước không che được nét chì đậm.", thoi_gian_phut: 5 },
        { tieu_de: "Phác con thuyền", chi_tiet: "Ở giữa tranh, vẽ thân thuyền là hình thang đáy nhỏ, hai mũi vểnh lên. Thêm một hình tam giác nhọn ở giữa.", meo: "Gấp một chiếc thuyền giấy thật đặt trước mặt để nhìn theo.", thoi_gian_phut: 8 },
        { tieu_de: "Tô sáp phần sáng", chi_tiet: "Tô kín mặt trăng bằng sáp vàng và con thuyền bằng sáp trắng kem. Kẻ các vệt sóng ngắn màu vàng bên dưới mặt trăng. Chấm sao bằng sáp trắng.", meo: "Ấn mạnh tay và tô kín. Chỗ nào hở, màu nước sẽ ngấm vào.", thoi_gian_phut: 12 },
        { tieu_de: "Phủ màu nước", chi_tiet: "Quét xanh đậm lên bầu trời, đậm ở trên và nhạt dần xuống. Rửa cọ, quét xanh lam ngọc lên mặt nước. Quét đè qua cả phần sáp.", meo: "Quét một lượt rồi để yên. Chà cọ nhiều lần làm giấy bị xù.", thoi_gian_phut: 15 },
        { tieu_de: "Đi nét và tạo khối", chi_tiet: "Chờ tranh khô hẳn. Tô đậm hơn một chút mặt dưới của thuyền, rồi viền thuyền bằng bút đen. Chấm lại vài ngôi sao nếu bị mờ.", meo: "Chạm mu bàn tay vào giấy: còn mát là chưa khô.", thoi_gian_phut: 20 }],
      an_toan: ["Để cốc nước rửa cọ xa cốc nước uống.", "Rửa tay sau khi dùng sáp dầu và màu nước."],
      hoan_thien: "Khi tranh khô, gỡ băng keo từ từ theo hướng ra ngoài để có viền trắng gọn.",
      bien_tau: ["Rắc vài hạt muối lên màu nước còn ướt để tạo vân lấp lánh.", "Thêm hoa đăng quanh thuyền cho tranh Trung thu."] }),
  ];
})();
