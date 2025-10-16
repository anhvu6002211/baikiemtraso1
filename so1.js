// ==========================
// LỚP HỌC SINH
// ==========================
class HocSinh {
  // Chấp nhận cả khóa cũ (maHS, diemTB) để tương thích ngược
  constructor({
    maHS = null,
    maHocSinh = null,
    hoTen,
    lopHoc,
    diemTB,
    diemTrungBinh,
    hanhKiem,
  }) {
    this.maHocSinh = maHocSinh || maHS;
    this.hoTen = hoTen;
    this.lopHoc = lopHoc;
    const diem =
      diemTrungBinh !== undefined && diemTrungBinh !== null
        ? diemTrungBinh
        : diemTB;
    this.diemTrungBinh = Number(diem);
    this.hanhKiem = hanhKiem;
  }
}

// ==========================
// HỆ THỐNG QUẢN LÝ TRƯỜNG HỌC
// ==========================
class SchoolSystem {
  constructor(data = []) {
    // Dữ liệu và biến đếm
    this.danhSachHocSinh = [];
    this.soLuongHocSinh = 0;
    // Khởi tạo nếu có dữ liệu ban đầu
    this.khoiTao(data);
  }

  // ========= Helpers =========
  _taoMaHocSinh() {
    const year = new Date().getFullYear();
    // số thứ tự 3 chữ số
    return `ma${year}${(this.soLuongHocSinh + 1).toString().padStart(3, "0")}`;
  }

  _laMaHocSinhHopLe(ma) {
    // ma + YYYY + NNN (3 chữ số)
    return /^ma\d{4}\d{3}$/.test(String(ma));
  }

  _normalizeHanhKiem(hk) {
    if (!hk) return hk;
    const s = String(hk).trim().toLowerCase();
    if (s === "tốt" || s === "tot") return "Tốt";
    if (s === "khá" || s === "kha") return "Khá";
    if (
      s === "trung bình" ||
      s === "trung binh" ||
      s === "trungbình" ||
      s === "trungbinh"
    )
      return "Trung bình";
    if (s === "yếu" || s === "yeu") return "Yếu";

    return hk;
  }

  _sanitizeDiem(d) {
    let v = Number(d);
    if (Number.isNaN(v)) v = 0;
    if (v < 0) v = 0;
    if (v > 10) v = 10;
    return v;
  }

  // ========= API theo yêu cầu =========
  khoiTao(duLieu = []) {
    if (!Array.isArray(duLieu)) {
      this.danhSachHocSinh = [];
      this.soLuongHocSinh = 0;
      return;
    }
    this.danhSachHocSinh = duLieu.map((hocSinhRaw) => {
      const banSao = { ...hocSinhRaw };
      // Hỗ trợ cả diemTB và diemTrungBinh
      const diemGoc =
        banSao.diemTrungBinh !== undefined
          ? banSao.diemTrungBinh
          : banSao.diemTB;
      banSao.diemTrungBinh = this._sanitizeDiem(diemGoc);
      banSao.hanhKiem = this._normalizeHanhKiem(banSao.hanhKiem);
      return new HocSinh(banSao);
    });
    // Biến đếm dựa trên số lượng hiện có
    this.soLuongHocSinh = this.danhSachHocSinh.length;
  }

  themHocSinh(hocSinhMoi) {
    const maMoi = this._taoMaHocSinh();
    // Tăng biến đếm ngay khi cấp mã để tránh trùng lặp về sau
    this.soLuongHocSinh++;
    const duLieuThem = { ...hocSinhMoi, maHocSinh: maMoi };
    const diemNhap =
      duLieuThem.diemTrungBinh !== undefined &&
      duLieuThem.diemTrungBinh !== null
        ? duLieuThem.diemTrungBinh
        : duLieuThem.diemTB;
    duLieuThem.diemTrungBinh = this._sanitizeDiem(diemNhap);
    duLieuThem.hanhKiem = this._normalizeHanhKiem(duLieuThem.hanhKiem);
    const hocSinh = new HocSinh(duLieuThem);
    this.danhSachHocSinh.push(hocSinh);
    // Theo yêu cầu: trả về String (mã HS mới)
    return maMoi;
  }

  timHocSinh(maHocSinh) {
    // Kiểm tra định dạng mã trước
    if (!this._laMaHocSinhHopLe(maHocSinh)) return null;
    const hocSinhTimThay = this.danhSachHocSinh.find(
      (hocSinh) => hocSinh.maHocSinh === maHocSinh
    );
    if (hocSinhTimThay) {
      return hocSinhTimThay;
    }
    return null;
  }

  capNhatThongTin(maHocSinh, duLieuMoi = {}) {
    const hocSinh = this.timHocSinh(maHocSinh);
    if (!hocSinh) return false;
    Object.keys(duLieuMoi).forEach((khoa) => {
      if (khoa === "maHS" || khoa === "maHocSinh") return; // Không cho phép cập nhật mã
      // Cập nhật điểm: chấp nhận cả 'diemTB' và 'diemTrungBinh'
      if (khoa === "diemTB" || khoa === "diemTrungBinh") {
        hocSinh.diemTrungBinh = this._sanitizeDiem(duLieuMoi[khoa]);
      } else {
        if (khoa === "hanhKiem") {
          hocSinh.hanhKiem = this._normalizeHanhKiem(duLieuMoi[khoa]);
        } else {
          if (khoa in hocSinh) {
            hocSinh[khoa] = duLieuMoi[khoa];
          }
        }
      }
    });
    return true;
  }

  xoaHocSinh(maHocSinh) {
    const chiSo = this.danhSachHocSinh.findIndex(
      (hocSinh) => hocSinh.maHocSinh === maHocSinh
    );
    if (chiSo === -1) return false;
    this.danhSachHocSinh.splice(chiSo, 1);
    return true;
  }

  layDanhSachTheoLop(lopHoc) {
    return this.danhSachHocSinh.filter((hocSinh) => hocSinh.lopHoc === lopHoc);
  }

  thongKeHocLuc() {
    const ketQua = { XuatSac: 0, Gioi: 0, Kha: 0, TrungBinh: 0, Kem: 0 };

    this.danhSachHocSinh.forEach((hocSinh) => {
      if (hocSinh.diemTrungBinh >= 9) {
        ketQua.XuatSac++;
      } else {
        if (hocSinh.diemTrungBinh >= 8) {
          ketQua.Gioi++;
        } else {
          if (hocSinh.diemTrungBinh >= 6.5) {
            ketQua.Kha++;
          } else {
            if (hocSinh.diemTrungBinh >= 5) {
              ketQua.TrungBinh++;
            } else {
              ketQua.Kem++;
            }
          }
        }
      }
    });

    return ketQua;
  }

  sapXepTheoDiem(thuTu = "tang") {
    return [...this.danhSachHocSinh].sort((hsA, hsB) => {
      if (thuTu === "tang") {
        return hsA.diemTrungBinh - hsB.diemTrungBinh;
      } else {
        return hsB.diemTrungBinh - hsA.diemTrungBinh;
      }
    });
  }
}

// ==========================
// TEST DỮ LIỆU MẪU
// ==========================
const school = new SchoolSystem();

school.themHocSinh({
  hoTen: "Nguyễn Văn A",
  lopHoc: "10A1",
  diemTrungBinh: 9.2,
  hanhKiem: "Tốt",
});
school.themHocSinh({
  hoTen: "Trần Thị B",
  lopHoc: "10A1",
  diemTrungBinh: 8.5,
  hanhKiem: "Khá",
});
school.themHocSinh({
  hoTen: "Lê Văn C",
  lopHoc: "10A2",
  diemTrungBinh: 7.1,
  hanhKiem: "Trung bình",
});


school.themHocSinh({
  hoTen: "Phạm Thị D",
  lopHoc: "10A2",
  diemTrungBinh: 6.8,
  hanhKiem: "Khá",
});
school.themHocSinh({
  hoTen: "Vũ Văn E",
  lopHoc: "10A3",
  diemTrungBinh: 4.9,
  hanhKiem: "Yếu",
});
school.themHocSinh({
  hoTen: "Đỗ Thị F",
  lopHoc: "10A1",
  diemTrungBinh: 5.5,
  hanhKiem: "Trung bình",
});
school.themHocSinh({
  hoTen: "Hoàng Văn G",
  lopHoc: "10A3",
  diemTrungBinh: 9.0,
  hanhKiem: "Tốt",
});
school.themHocSinh({
  hoTen: "Trương Thị H",
  lopHoc: "10A2",
  diemTrungBinh: 7.8,
  hanhKiem: "Khá",
});

console.log("=== Danh sách học sinh ===");
console.table(school.danhSachHocSinh);

console.log("=== Tìm kiếm ma2025001 ===");
console.log(school.timHocSinh("ma2025001"));

console.log("=== Thống kê học lực ===");
console.log(school.thongKeHocLuc());

console.log("=== Sắp xếp điểm giảm dần ===");
console.table(school.sapXepTheoDiem("giam"));

// Xuất (tùy môi trường)
try {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { HocSinh, SchoolSystem };
  } else if (typeof window !== "undefined") {
    window.HocSinh = HocSinh;
    window.SchoolSystem = SchoolSystem;
  }
} catch (_) {}
