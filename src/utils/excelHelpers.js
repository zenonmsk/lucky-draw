import * as XLSX from 'xlsx';

export const parseExcel = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);

      const formatted = json.map(item => ({
        MNV: String(item.MNV || Math.floor(10000 + Math.random() * 90000)),
        HoTen: item.HoTen || "Thành viên may mắn",
        PhongBan: item.PhongBan || "Khối nội bộ",
      }));
      resolve(formatted);
    };
    reader.readAsArrayBuffer(file);
  });
};