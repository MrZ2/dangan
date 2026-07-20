import React from 'react';
import ReactDOM from 'react-dom/client';

/**
 * 通用打印功能 - 打开新窗口渲染内容并调用浏览器打印
 * @param content - 要打印的 React 元素
 * @param title - 打印窗口标题
 */
export function printContent(content: React.ReactElement, title = '打印'): void {
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  if (!printWindow) return;

  printWindow.document.title = title;
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>${title}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif; padding: 40px; color: #333; }
        h2 { text-align: center; margin-bottom: 24px; font-size: 20px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th, td { border: 1px solid #333; padding: 8px 12px; font-size: 13px; text-align: left; }
        th { background: #f5f5f5; font-weight: 600; width: 120px; }
        .info-table td { width: auto; }
        .footer { margin-top: 40px; font-size: 13px; }
        .footer span { display: inline-block; min-width: 120px; }
        .stamp { float: right; margin-top: 20px; }
        @media print {
          body { padding: 20px; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div id="print-root"></div>
      <div class="no-print" style="text-align:center;margin-top:30px;">
        <button onclick="window.print()" style="padding:8px 24px;font-size:14px;cursor:pointer;">🖨️ 打印</button>
      </div>
    </body>
    </html>
  `);
  printWindow.document.close();

  // Render React content into the print window
  setTimeout(() => {
    const rootEl = printWindow.document.getElementById('print-root');
    if (rootEl) {
      const root = ReactDOM.createRoot(rootEl);
      root.render(content);
    }
  }, 100);
}

/**
 * 渲染单据信息表（通用打印组件）
 */
export const DocInfoTable: React.FC<{
  title: string;
  items: { label: string; value: string }[];
}> = ({ title, items }) => (
  <div>
    <h2>{title}</h2>
    <table className="info-table">
      <tbody>
        {items.map((item, i) => (
          <tr key={i}>
            <th>{item.label}</th>
            <td>{item.value || '-'}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <div className="footer">
      <p><span>经办人：__________</span><span>日期：__________</span></p>
      <p className="stamp">（签章处）</p>
    </div>
  </div>
);
