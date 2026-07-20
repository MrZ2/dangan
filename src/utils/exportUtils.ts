import * as XLSX from 'xlsx';

const EXPORT_PREFIX = '档案管理_';

/**
 * 导出数据为 Excel 文件
 * @param data - 要导出的数据数组
 * @param columns - 列定义 { title, dataIndex }
 * @param filename - 文件名（不含扩展名）
 */
export function exportToExcel<T extends Record<string, unknown>>(
  data: T[],
  columns: { title: string; dataIndex: string }[],
  filename: string,
): void {
  // 构建导出数据：按列定义提取字段
  const exportData = data.map((row) => {
    const record: Record<string, unknown> = {};
    columns.forEach((col) => {
      record[col.title] = row[col.dataIndex] ?? '';
    });
    return record;
  });

  const worksheet = XLSX.utils.json_to_sheet(exportData);

  // 设置列宽
  const colWidths = columns.map((col) => ({
    wch: Math.max(col.title.length * 2, 15),
  }));
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

  XLSX.writeFile(workbook, `${EXPORT_PREFIX}${filename}.xlsx`);
}

/**
 * 多 Sheet 导出（按分组字段分组）
 * @param data - 要导出的数据数组
 * @param columns - 列定义
 * @param groupBy - 分组字段名
 * @param filename - 文件名
 */
export function exportToExcelMultiSheet<T extends Record<string, unknown>>(
  data: T[],
  columns: { title: string; dataIndex: string }[],
  groupBy: string,
  filename: string,
): void {
  const groups = new Map<string, T[]>();
  data.forEach((row) => {
    const key = String(row[groupBy] || '\u672a\u5206\u7ec4');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(row);
  });

  const workbook = XLSX.utils.book_new();
  groups.forEach((rows, groupName) => {
    const exportData = rows.map((row) => {
      const record: Record<string, unknown> = {};
      columns.forEach((col) => {
        record[col.title] = row[col.dataIndex] ?? '';
      });
      return record;
    });
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const colWidths = columns.map((col) => ({
      wch: Math.max(col.title.length * 2, 15),
    }));
    worksheet['!cols'] = colWidths;
    // Sheet name max 31 chars
    const sheetName = groupName.substring(0, 31);
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  });

  XLSX.writeFile(workbook, `${EXPORT_PREFIX}${filename}.xlsx`);
}

/**
 * 下载导入模板
 * @param headers - 表头数组
 * @param sampleData - 示例数据行
 * @param filename - 文件名
 */
export function downloadTemplate(
  headers: string[],
  sampleData?: string[],
  filename?: string,
): void {
  const wsData: string[][] = [headers];
  if (sampleData) wsData.push(sampleData);
  const worksheet = XLSX.utils.aoa_to_sheet(wsData);
  const colWidths = headers.map((h) => ({ wch: Math.max(h.length * 2, 15) }));
  worksheet['!cols'] = colWidths;
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '\u5bfc\u5165\u6a21\u677f');
  XLSX.writeFile(workbook, `${EXPORT_PREFIX}${filename || '\u5bfc\u5165\u6a21\u677f'}.xlsx`);
}

/**
 * 下载 JSON 备份文件
 * @param data - 备份数据
 * @param filename - 文件名
 */
export function downloadJSON(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${EXPORT_PREFIX}${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 读取上传的 JSON 文件
 * @param file - 上传的文件
 * @returns Promise<T> 解析后的 JSON 数据
 */
export function readJSONFile<T>(file: File): Promise<T> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        resolve(data as T);
      } catch (err) {
        reject(new Error('JSON 文件解析失败'));
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file);
  });
}
