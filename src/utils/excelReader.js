import * as XLSX from "xlsx";

export const readExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(firstSheet);
      const words = jsonData.map((row, idx) => ({
        id: idx,
        word: row.Word || row.word || Object.values(row)[0],
        meaning: row.Meaning || row.meaning || "",
        unit: row.Unit || row.unit || "",
      })).filter(item => item.word);
      resolve(words);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
};